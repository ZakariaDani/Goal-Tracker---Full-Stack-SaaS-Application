import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';
import { DepositResponseDto } from './dto/deposit-response.dto';

@Injectable()
export class DepositsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  async create(
    createDepositDto: CreateDepositDto,
    userId: string,
  ): Promise<DepositResponseDto> {
    // Check if goal exists and belongs to user
    const goal = await this.prisma.goal.findFirst({
      where: { 
        id: createDepositDto.goalId,
        userId: userId,
      },
    });

    if (!goal) {
      throw new NotFoundException(
        `Goal with ID ${createDepositDto.goalId} not found or you don't have access to it`,
      );
    }

    // Check if goal is accessible based on plan limits
    await this.checkGoalAccess(createDepositDto.goalId, userId);

    const deposit = await this.prisma.deposit.create({
      data: {
        amount: createDepositDto.amount,
        date: new Date(createDepositDto.date),
        goalId: createDepositDto.goalId,
      },
    });

    return this.mapToResponseDto(deposit);
  }

  async findAll(goalId?: string): Promise<DepositResponseDto[]> {
    const where = goalId ? { goalId } : {};

    const deposits = await this.prisma.deposit.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
    });

    return deposits.map((deposit) => this.mapToResponseDto(deposit));
  }

  async findOne(id: string, userId: string): Promise<DepositResponseDto> {
    const deposit = await this.prisma.deposit.findUnique({
      where: { id },
      include: {
        goal: true,
      },
    });

    if (!deposit) {
      throw new NotFoundException(`Deposit with ID ${id} not found`);
    }

    // Check if the deposit's goal belongs to the user
    if (deposit.goal.userId !== userId) {
      throw new ForbiddenException(`You don't have access to this deposit`);
    }

    // Check if goal is accessible based on plan limits
    await this.checkGoalAccess(deposit.goalId, userId);

    return this.mapToResponseDto(deposit);
  }

  async update(
    id: string,
    updateDepositDto: UpdateDepositDto,
    userId: string,
  ): Promise<DepositResponseDto> {
    // Check if deposit exists and user has access (including plan limits)
    const existingDeposit = await this.findOne(id, userId);

    const data: any = {
      ...updateDepositDto,
    };

    // Convert date string to Date object if provided
    if (updateDepositDto.date) {
      data.date = new Date(updateDepositDto.date);
    }

    const deposit = await this.prisma.deposit.update({
      where: { id },
      data,
    });

    return this.mapToResponseDto(deposit);
  }

  async remove(id: string, userId: string): Promise<void> {
    // Check if deposit exists and user has access (including plan limits)
    await this.findOne(id, userId);

    await this.prisma.deposit.delete({
      where: { id },
    });
  }

  async findByGoal(goalId: string, userId: string): Promise<DepositResponseDto[]> {
    // Check if goal exists and belongs to user
    const goal = await this.prisma.goal.findFirst({
      where: { 
        id: goalId,
        userId: userId,
      },
    });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${goalId} not found`);
    }

    // Check if goal is accessible based on plan limits
    await this.checkGoalAccess(goalId, userId);

    return this.findAll(goalId);
  }

  async getDepositStats(goalId: string, userId: string) {
    const deposits = await this.findByGoal(goalId, userId);

    const totalAmount = deposits.reduce(
      (sum, deposit) => sum + deposit.amount,
      0,
    );

    const sortedDeposits = [...deposits].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    return {
      goalId,
      totalDeposits: deposits.length,
      totalAmount: Math.round(totalAmount * 100) / 100,
      averageDeposit:
        deposits.length > 0
          ? Math.round((totalAmount / deposits.length) * 100) / 100
          : 0,
      lastDeposit: deposits[0] || null,
      firstDeposit: sortedDeposits[0] || null,
    };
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

  private mapToResponseDto(deposit: any): DepositResponseDto {
    return {
      id: deposit.id,
      amount: deposit.amount,
      date: deposit.date,
      goalId: deposit.goalId,
      createdAt: deposit.createdAt,
      updatedAt: deposit.updatedAt,
    };
  }
}

