import { IsNumber, IsDateString, IsUUID, Min } from 'class-validator';

export class CreateDepositDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  date: string;

  @IsUUID()
  goalId: string;
}

