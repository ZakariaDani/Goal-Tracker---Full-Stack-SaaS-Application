export enum PlanType {
  FREE = 'FREE',
  PRO = 'PRO',
}

export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
  TRIAL = 'TRIAL',
}

export interface Subscription {
  id: string;
  userId: string;
  planType: PlanType;
  billingCycle?: BillingCycle;
  status: SubscriptionStatus;
  startDate: string;
  endDate?: string;
  cancelledAt?: string;
  price?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlanLimits {
  maxGoals: number;
  hasAdvancedAnalytics: boolean;
  hasExportFeature: boolean;
  hasGoalTemplates: boolean;
  hasPrioritySupport: boolean;
}

export interface CreateSubscriptionDto {
  planType: PlanType;
  billingCycle?: BillingCycle;
  price?: number;
  endDate?: string;
}

export interface SubscriptionStats {
  total: number;
  free: number;
  pro: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  totalRevenue: number;
}

