import { DepositResponseDto } from '../../deposits/dto/deposit-response.dto';
export declare class GoalResponseDto {
    id: string;
    name: string;
    targetAmount: number;
    description?: string;
    category?: string;
    currency?: string;
    createdAt: Date;
    updatedAt: Date;
    deposits?: DepositResponseDto[];
    totalDeposited?: number;
    remainingAmount?: number;
    progressPercentage?: number;
}
