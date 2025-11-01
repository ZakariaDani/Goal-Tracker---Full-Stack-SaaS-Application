import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getAdvancedAnalytics(user: any): Promise<{
        monthlyTrendsByCurrency: import("./analytics.service").MonthlyDataByCurrency[];
        categoryBreakdownByCurrency: import("./analytics.service").CategoryBreakdownByCurrency[];
        goalProgressChart: import("./analytics.service").GoalProgress[];
        depositTrendsByCurrency: import("./analytics.service").DepositTrendByCurrency[];
        savingsVelocityByCurrency: import("./analytics.service").SavingsVelocityByCurrency[];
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
}
