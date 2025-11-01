import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
export interface MonthlyData {
    month: string;
    deposited: number;
    goalCount: number;
}
export interface MonthlyDataByCurrency {
    currency: string;
    data: MonthlyData[];
}
export interface CategoryBreakdown {
    category: string;
    count: number;
    totalTarget: number;
    totalDeposited: number;
    percentage: number;
}
export interface CategoryBreakdownByCurrency {
    currency: string;
    data: CategoryBreakdown[];
}
export interface GoalProgress {
    goalId: string;
    goalName: string;
    progressPercentage: number;
    totalDeposited: number;
    targetAmount: number;
    currency?: string;
}
export interface DepositTrend {
    date: string;
    amount: number;
    cumulativeAmount: number;
}
export interface DepositTrendByCurrency {
    currency: string;
    data: DepositTrend[];
}
export interface SavingsVelocityByCurrency {
    currency: string;
    last30Days: number;
    previous30Days: number;
    changePercentage: number;
    trend: 'up' | 'down' | 'stable';
}
export declare class AnalyticsService {
    private readonly prisma;
    private readonly subscriptionsService;
    constructor(prisma: PrismaService, subscriptionsService: SubscriptionsService);
    getAdvancedAnalytics(userId: string): Promise<{
        monthlyTrendsByCurrency: MonthlyDataByCurrency[];
        categoryBreakdownByCurrency: CategoryBreakdownByCurrency[];
        goalProgressChart: GoalProgress[];
        depositTrendsByCurrency: DepositTrendByCurrency[];
        savingsVelocityByCurrency: SavingsVelocityByCurrency[];
        predictions: ({
            goalId: string;
            goalName: string;
            estimatedCompletionDate: string;
            daysRemaining: number;
            averageDepositPerDay: number;
            remainingAmount: number;
            currency: any;
        } | null)[];
    }>;
    private getMonthlyTrendsByCurrency;
    private getMonthlyTrends;
    private getCategoryBreakdownByCurrency;
    private getCategoryBreakdown;
    private getGoalProgressChart;
    private getDepositTrendsByCurrency;
    private getDepositTrends;
    private getSavingsVelocityByCurrency;
    private getSavingsVelocity;
    private getPredictions;
}
