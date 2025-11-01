import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { GoalResponseDto } from './dto/goal-response.dto';
import { GoalTemplate } from './dto/goal-template.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
export declare class GoalsService {
    private readonly prisma;
    private readonly subscriptionsService;
    constructor(prisma: PrismaService, subscriptionsService: SubscriptionsService);
    create(createGoalDto: CreateGoalDto, userId: string): Promise<GoalResponseDto>;
    findAll(userId: string): Promise<GoalResponseDto[]>;
    findOne(id: string, userId: string): Promise<GoalResponseDto>;
    update(id: string, updateGoalDto: UpdateGoalDto, userId: string): Promise<GoalResponseDto>;
    remove(id: string, userId: string): Promise<void>;
    getStats(id: string, userId: string): Promise<{
        goalId: string;
        targetAmount: number;
        totalDeposited: number;
        remainingAmount: number;
        progressPercentage: number;
        depositsCount: number;
        isCompleted: boolean;
    }>;
    getAllStats(userId: string): Promise<{
        totalGoals: number;
        completedGoals: number;
        activeGoals: number;
        totalTarget: number;
        totalDeposited: number;
        totalRemaining: number;
        overallProgress: number;
    }>;
    getTemplates(userId: string): Promise<GoalTemplate[]>;
    private checkGoalAccess;
    private mapToResponseDto;
}
