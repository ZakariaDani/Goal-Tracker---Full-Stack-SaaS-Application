import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateDepositDto } from './create-deposit.dto';

export class UpdateDepositDto extends PartialType(
  OmitType(CreateDepositDto, ['goalId'] as const),
) {}

