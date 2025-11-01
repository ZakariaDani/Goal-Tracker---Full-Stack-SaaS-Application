export declare enum SubscriptionStatus {
    ACTIVE = "ACTIVE",
    EXPIRED = "EXPIRED",
    CANCELLED = "CANCELLED",
    TRIAL = "TRIAL"
}
export declare class SubscriptionResponseDto {
    id: string;
    userId: string;
    planType: string;
    billingCycle?: string;
    status: SubscriptionStatus;
    startDate: Date;
    endDate?: Date;
    cancelledAt?: Date;
    price?: number;
    createdAt: Date;
    updatedAt: Date;
}
