export declare enum PlanType {
    FREE = "FREE",
    PRO = "PRO"
}
export declare enum BillingCycle {
    MONTHLY = "MONTHLY",
    YEARLY = "YEARLY"
}
export declare class CreateSubscriptionDto {
    planType: PlanType;
    billingCycle?: BillingCycle;
    price?: number;
    endDate?: string;
}
