import { PrismaService } from '../prisma/prisma.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { SubscriptionResponseDto } from './dto/subscription-response.dto';
import { PlanLimitsDto } from './dto/plan-limits.dto';
export declare class SubscriptionsService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getActiveSubscription(userId: string): Promise<SubscriptionResponseDto | null>;
    getOrCreateFreeSubscription(userId: string): Promise<SubscriptionResponseDto>;
    create(userId: string, createSubscriptionDto: CreateSubscriptionDto): Promise<SubscriptionResponseDto>;
    cancel(userId: string): Promise<SubscriptionResponseDto>;
    getPlanLimits(userId: string): Promise<PlanLimitsDto>;
    canCreateGoal(userId: string): Promise<boolean>;
    findAll(userId: string): Promise<SubscriptionResponseDto[]>;
    findAllAdmin(): Promise<SubscriptionResponseDto[]>;
    getStats(): Promise<{
        total: number;
        free: number;
        pro: number;
        monthlyRevenue: number;
        yearlyRevenue: number;
        totalRevenue: number;
    }>;
    expireSubscriptions(): Promise<number>;
    private mapToResponseDto;
}
