import { IsEnum, IsOptional, IsNumber, IsDateString } from 'class-validator';

export enum PlanType {
  FREE = 'FREE',
  PRO = 'PRO',
}

export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

export class CreateSubscriptionDto {
  @IsEnum(PlanType)
  planType: PlanType;

  @IsOptional()
  @IsEnum(BillingCycle)
  billingCycle?: BillingCycle;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

