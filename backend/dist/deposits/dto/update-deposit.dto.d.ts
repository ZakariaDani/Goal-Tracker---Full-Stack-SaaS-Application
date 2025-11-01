import { CreateDepositDto } from './create-deposit.dto';
declare const UpdateDepositDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateDepositDto, "goalId">>>;
export declare class UpdateDepositDto extends UpdateDepositDto_base {
}
export {};
