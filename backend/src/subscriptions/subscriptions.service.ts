import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateSubscriptionDto,
  PlanType,
  BillingCycle,
} from './dto/create-subscription.dto';
import {
  SubscriptionResponseDto,
  SubscriptionStatus,
} from './dto/subscription-response.dto';
import { PlanLimitsDto, PLAN_LIMITS } from './dto/plan-limits.dto';

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get the active subscription for a user
   */
  async getActiveSubscription(
    userId: string,
  ): Promise<SubscriptionResponseDto | null> {
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        OR: [
          { endDate: null }, // FREE plan (never expires)
          { endDate: { gte: new Date() } }, // PRO plan not yet expired
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!subscription) {
      return null;
    }

    return this.mapToResponseDto(subscription);
  }

  /**
   * Get or create a FREE subscription for new users
   * Uses transaction to prevent race condition duplicates
   */
  async getOrCreateFreeSubscription(
    userId: string,
  ): Promise<SubscriptionResponseDto> {
    // Use a transaction to prevent race conditions
    const subscriptionData = await this.prisma.$transaction(async (tx) => {
      const now = new Date();
      
      // Get ALL active subscriptions for the user
      const activeSubscriptions = await tx.subscription.findMany({
        where: {
          userId,
          status: 'ACTIVE',
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Check each subscription to see if it's truly valid
      let validSubscription = null;
      const expiredIds: string[] = [];

      for (const sub of activeSubscriptions) {
        // FREE plans (endDate = null) are always valid
        if (sub.endDate === null) {
          validSubscription = sub;
          break;
        }
        // PRO plans - check if endDate is in the future
        else if (sub.endDate > now) {
          validSubscription = sub;
          break;
        }
        // Expired subscription
        else {
          expiredIds.push(sub.id);
        }
      }

      // If we found expired subscriptions, mark them as EXPIRED
      if (expiredIds.length > 0) {
        await tx.subscription.updateMany({
          where: {
            id: { in: expiredIds },
          },
          data: {
            status: 'EXPIRED',
          },
        });

        // Update user plan to free
        await tx.user.update({
          where: { id: userId },
          data: { plan: 'free' },
        });

        this.logger.log(
          `Auto-downgraded user ${userId} from expired PRO to FREE plan (${expiredIds.length} subscription(s) expired)`,
        );
      }

      // If we found a valid subscription, return it
      if (validSubscription) {
        return validSubscription;
      }

      // Create a FREE subscription for the user
      return await tx.subscription.create({
        data: {
          userId,
          planType: 'FREE',
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: null, // FREE plan never expires
        },
      });
    });

    return this.mapToResponseDto(subscriptionData);
  }

  /**
   * Create a new subscription (upgrade from FREE to PRO)
   */
  async create(
    userId: string,
    createSubscriptionDto: CreateSubscriptionDto,
  ): Promise<SubscriptionResponseDto> {
    const { planType, billingCycle, price } = createSubscriptionDto;

    // Validate PRO plan requirements
    if (planType === PlanType.PRO) {
      if (!billingCycle) {
        throw new BadRequestException(
          'Billing cycle is required for PRO plan',
        );
      }
      if (!price || price <= 0) {
        throw new BadRequestException('Price is required for PRO plan');
      }
    }

    // Cancel any existing active subscriptions
    await this.prisma.subscription.updateMany({
      where: {
        userId,
        status: 'ACTIVE',
      },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    // Calculate end date for PRO plan
    let endDate: Date | null = null;
    if (planType === PlanType.PRO && billingCycle) {
      const now = new Date();
      endDate = new Date(now);
      if (billingCycle === BillingCycle.MONTHLY) {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (billingCycle === BillingCycle.YEARLY) {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }
    }

    // Create new subscription
    const subscription = await this.prisma.subscription.create({
      data: {
        userId,
        planType,
        billingCycle: billingCycle || null,
        status: 'ACTIVE',
        price: price || null,
        startDate: new Date(),
        endDate,
      },
    });

    // Update user's plan field for backward compatibility
    await this.prisma.user.update({
      where: { id: userId },
      data: { plan: planType.toLowerCase() },
    });

    return this.mapToResponseDto(subscription);
  }

  /**
   * Cancel a subscription
   */
  async cancel(userId: string): Promise<SubscriptionResponseDto> {
    const subscription = await this.getActiveSubscription(userId);

    if (!subscription) {
      throw new NotFoundException('No active subscription found');
    }

    if (subscription.planType === 'FREE') {
      throw new BadRequestException('Cannot cancel FREE plan');
    }

    const updated = await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    // Downgrade user to FREE plan
    await this.prisma.user.update({
      where: { id: userId },
      data: { plan: 'free' },
    });

    // Create a new FREE subscription
    await this.prisma.subscription.create({
      data: {
        userId,
        planType: 'FREE',
        status: 'ACTIVE',
        startDate: new Date(),
        endDate: null,
      },
    });

    return this.mapToResponseDto(updated);
  }

  /**
   * Get plan limits for a user
   */
  async getPlanLimits(userId: string): Promise<PlanLimitsDto> {
    const subscription = await this.getOrCreateFreeSubscription(userId);
    return PLAN_LIMITS[subscription.planType as keyof typeof PLAN_LIMITS];
  }

  /**
   * Check if user can create more goals based on their plan
   */
  async canCreateGoal(userId: string): Promise<boolean> {
    const limits = await this.getPlanLimits(userId);

    // Unlimited goals for PRO
    if (limits.maxGoals === -1) {
      return true;
    }

    // Check current goal count
    const goalCount = await this.prisma.goal.count({
      where: { userId },
    });

    return goalCount < limits.maxGoals;
  }

  /**
   * Get all subscriptions for a user (history)
   */
  async findAll(userId: string): Promise<SubscriptionResponseDto[]> {
    const subscriptions = await this.prisma.subscription.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return subscriptions.map((sub) => this.mapToResponseDto(sub));
  }

  /**
   * Admin: Get all subscriptions
   */
  async findAllAdmin(): Promise<SubscriptionResponseDto[]> {
    const subscriptions = await this.prisma.subscription.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return subscriptions.map((sub) => this.mapToResponseDto(sub));
  }

  /**
   * Get subscription statistics
   */
  async getStats() {
    const totalSubscriptions = await this.prisma.subscription.count({
      where: { status: 'ACTIVE' },
    });

    const freeUsers = await this.prisma.subscription.count({
      where: {
        planType: 'FREE',
        status: 'ACTIVE',
      },
    });

    const proUsers = await this.prisma.subscription.count({
      where: {
        planType: 'PRO',
        status: 'ACTIVE',
      },
    });

    const monthlyRevenue = await this.prisma.subscription.aggregate({
      where: {
        planType: 'PRO',
        status: 'ACTIVE',
        billingCycle: 'MONTHLY',
      },
      _sum: {
        price: true,
      },
    });

    const yearlyRevenue = await this.prisma.subscription.aggregate({
      where: {
        planType: 'PRO',
        status: 'ACTIVE',
        billingCycle: 'YEARLY',
      },
      _sum: {
        price: true,
      },
    });

    return {
      total: totalSubscriptions,
      free: freeUsers,
      pro: proUsers,
      monthlyRevenue: monthlyRevenue._sum.price || 0,
      yearlyRevenue: yearlyRevenue._sum.price || 0,
      totalRevenue:
        (monthlyRevenue._sum.price || 0) + (yearlyRevenue._sum.price || 0),
    };
  }

  /**
   * Cron job to expire subscriptions
   * Runs every day at midnight (00:00)
   * 
   * NOTE: This is for database cleanup and housekeeping only.
   * The PRIMARY access control is the real-time endDate check in 
   * getActiveSubscription() and getOrCreateFreeSubscription().
   * Even if this cron job doesn't run (app downtime), expired users
   * are automatically downgraded when they access the app.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async expireSubscriptions(): Promise<number> {
    this.logger.log('Running scheduled subscription expiration check...');

    const result = await this.prisma.subscription.updateMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          lte: new Date(),
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    if (result.count > 0) {
      this.logger.log(`Marked ${result.count} subscription(s) as EXPIRED`);
    }

    // Downgrade users to FREE plan
    const expiredSubscriptions = await this.prisma.subscription.findMany({
      where: {
        status: 'EXPIRED',
        endDate: {
          lte: new Date(),
        },
      },
      select: {
        userId: true,
      },
    });

    let downgraded = 0;
    for (const sub of expiredSubscriptions) {
      await this.prisma.user.update({
        where: { id: sub.userId },
        data: { plan: 'free' },
      });

      // Create a new FREE subscription
      await this.prisma.subscription.create({
        data: {
          userId: sub.userId,
          planType: 'FREE',
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: null,
        },
      });

      downgraded++;
    }

    if (downgraded > 0) {
      this.logger.log(`Downgraded ${downgraded} user(s) to FREE plan`);
    }

    this.logger.log('Subscription expiration check completed');
    return result.count;
  }

  /**
   * Map Prisma subscription to response DTO
   */
  private mapToResponseDto(subscription: any): SubscriptionResponseDto {
    return {
      id: subscription.id,
      userId: subscription.userId,
      planType: subscription.planType,
      billingCycle: subscription.billingCycle,
      status: subscription.status as SubscriptionStatus,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      cancelledAt: subscription.cancelledAt,
      price: subscription.price,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    };
  }
}

