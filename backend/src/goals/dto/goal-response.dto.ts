import { DepositResponseDto } from '../../deposits/dto/deposit-response.dto';

export class GoalResponseDto {
  id: string;
  name: string;
  targetAmount: number;
  description?: string;
  category?: string;
  currency?: string;
  createdAt: Date;
  updatedAt: Date;
  deposits?: DepositResponseDto[];
  
  // Computed fields
  totalDeposited?: number;
  remainingAmount?: number;
  progressPercentage?: number;
}

