import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    getCurrent(req: any): Promise<import("./dto/subscription-response.dto").SubscriptionResponseDto>;
    refresh(req: any): Promise<{
        message: string;
        subscription: import("./dto/subscription-response.dto").SubscriptionResponseDto;
    }>;
    getLimits(req: any): Promise<import("./dto/plan-limits.dto").PlanLimitsDto>;
    getHistory(req: any): Promise<import("./dto/subscription-response.dto").SubscriptionResponseDto[]>;
    create(req: any, createSubscriptionDto: CreateSubscriptionDto): Promise<import("./dto/subscription-response.dto").SubscriptionResponseDto>;
    cancel(req: any): Promise<import("./dto/subscription-response.dto").SubscriptionResponseDto>;
    findAll(): Promise<import("./dto/subscription-response.dto").SubscriptionResponseDto[]>;
    getStats(): Promise<{
        total: number;
        free: number;
        pro: number;
        monthlyRevenue: number;
        yearlyRevenue: number;
        totalRevenue: number;
    }>;
    expireSubscriptions(): Promise<{
        message: string;
    }>;
}
