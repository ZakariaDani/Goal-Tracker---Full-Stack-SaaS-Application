import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { GoalResponseDto } from './dto/goal-response.dto';
import { GOAL_TEMPLATES, GoalTemplate } from './dto/goal-template.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class GoalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  async create(
    createGoalDto: CreateGoalDto,
    userId: string,
  ): Promise<GoalResponseDto> {
    const goal = await this.prisma.goal.create({
      data: {
        ...createGoalDto,
        userId,
      },
      include: {
        deposits: true,
      },
    });

    return this.mapToResponseDto(goal);
  }

  async findAll(userId: string): Promise<GoalResponseDto[]> {
    // Get user's plan limits
    const planLimits = await this.subscriptionsService.getPlanLimits(userId);
    const maxGoals = planLimits.maxGoals;
    
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: {
          orderBy: {
            date: 'desc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      // If maxGoals is limited (not -1 for unlimited), only return that many
      ...(maxGoals > 0 ? { take: maxGoals } : {}),
    });

    return goals.map((goal) => this.mapToResponseDto(goal));
  }

  async findOne(id: string, userId: string): Promise<GoalResponseDto> {
    // Check if goal is accessible based on plan limits
    await this.checkGoalAccess(id, userId);

    const goal = await this.prisma.goal.findFirst({
      where: { id, userId },
      include: {
        deposits: {
          orderBy: {
            date: 'desc',
          },
        },
      },
    });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found`);
    }

    return this.mapToResponseDto(goal);
  }

  async update(
    id: string,
    updateGoalDto: UpdateGoalDto,
    userId: string,
  ): Promise<GoalResponseDto> {
    // Check if goal is accessible based on plan limits and exists
    await this.checkGoalAccess(id, userId);
    await this.findOne(id, userId);

    const goal = await this.prisma.goal.update({
      where: { id },
      data: updateGoalDto,
      include: {
        deposits: {
          orderBy: {
            date: 'desc',
          },
        },
      },
    });

    return this.mapToResponseDto(goal);
  }

  async remove(id: string, userId: string): Promise<void> {
    // Check if goal exists and belongs to user
    await this.findOne(id, userId);

    await this.prisma.goal.delete({
      where: { id },
    });
  }

  async getStats(id: string, userId: string) {
    const goal = await this.findOne(id, userId);

    const totalDeposited = goal.deposits?.reduce(
      (sum, deposit) => sum + deposit.amount,
      0,
    ) || 0;

    const remainingAmount = Math.max(goal.targetAmount - totalDeposited, 0);
    const progressPercentage = Math.min(
      (totalDeposited / goal.targetAmount) * 100,
      100,
    );

    return {
      goalId: goal.id,
      targetAmount: goal.targetAmount,
      totalDeposited,
      remainingAmount,
      progressPercentage: Math.round(progressPercentage * 100) / 100,
      depositsCount: goal.deposits?.length || 0,
      isCompleted: progressPercentage >= 100,
    };
  }

  async getAllStats(userId: string) {
    const goals = await this.findAll(userId);

    const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
    const totalDeposited = goals.reduce(
      (sum, goal) => sum + (goal.totalDeposited || 0),
      0,
    );
    const totalRemaining = Math.max(totalTarget - totalDeposited, 0);

    const completedGoals = goals.filter(
      (goal) => (goal.progressPercentage || 0) >= 100,
    ).length;

    return {
      totalGoals: goals.length,
      completedGoals,
      activeGoals: goals.length - completedGoals,
      totalTarget,
      totalDeposited,
      totalRemaining,
      overallProgress:
        totalTarget > 0
          ? Math.round((totalDeposited / totalTarget) * 100 * 100) / 100
          : 0,
    };
  }

  async getTemplates(userId: string): Promise<GoalTemplate[]> {
    // Check if user has PRO plan
    const planLimits = await this.subscriptionsService.getPlanLimits(userId);
    
    if (!planLimits.hasGoalTemplates) {
      throw new ForbiddenException(
        'Goal templates are a PRO feature. Please upgrade to access templates.',
      );
    }

    return GOAL_TEMPLATES;
  }

  /**
   * Check if a goal is accessible based on user's plan limits
   * Goals are accessible if they are within the most recent N goals (where N = plan limit)
   */
  private async checkGoalAccess(goalId: string, userId: string): Promise<void> {
    const planLimits = await this.subscriptionsService.getPlanLimits(userId);
    const maxGoals = planLimits.maxGoals;

    // If unlimited (-1), allow access
    if (maxGoals === -1) {
      return;
    }

    // Get the IDs of accessible goals (most recent N)
    const accessibleGoals = await this.prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: maxGoals,
      select: { id: true },
    });

    const accessibleGoalIds = accessibleGoals.map(g => g.id);

    // Check if the requested goal is in the accessible list
    if (!accessibleGoalIds.includes(goalId)) {
      throw new ForbiddenException(
        `This goal is not accessible with your current plan. You can access your ${maxGoals} most recent goal(s). Upgrade to PRO for unlimited access to all your goals.`,
      );
    }
  }

  // Helper method to map Prisma model to Response DTO with computed fields
  private mapToResponseDto(goal: any): GoalResponseDto {
    const deposits = goal.deposits || [];
    const totalDeposited = deposits.reduce(
      (sum: number, deposit: any) => sum + deposit.amount,
      0,
    );

    const remainingAmount = Math.max(goal.targetAmount - totalDeposited, 0);
    const progressPercentage = Math.min(
      (totalDeposited / goal.targetAmount) * 100,
      100,
    );

    return {
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      description: goal.description,
      category: goal.category,
      currency: goal.currency,
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt,
      deposits: deposits.map((deposit: any) => ({
        id: deposit.id,
        amount: deposit.amount,
        date: deposit.date,
        goalId: deposit.goalId,
        createdAt: deposit.createdAt,
        updatedAt: deposit.updatedAt,
      })),
      totalDeposited: Math.round(totalDeposited * 100) / 100,
      remainingAmount: Math.round(remainingAmount * 100) / 100,
      progressPercentage: Math.round(progressPercentage * 100) / 100,
    };
  }
}

