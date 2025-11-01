import { DepositsService } from './deposits.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';
export declare class DepositsController {
    private readonly depositsService;
    constructor(depositsService: DepositsService);
    create(createDepositDto: CreateDepositDto, user: any): Promise<import("./dto/deposit-response.dto").DepositResponseDto>;
    findAll(goalId?: string): Promise<import("./dto/deposit-response.dto").DepositResponseDto[]>;
    findByGoal(goalId: string, user: any): Promise<import("./dto/deposit-response.dto").DepositResponseDto[]>;
    getDepositStats(goalId: string, user: any): Promise<{
        goalId: string;
        totalDeposits: number;
        totalAmount: number;
        averageDeposit: number;
        lastDeposit: import("./dto/deposit-response.dto").DepositResponseDto;
        firstDeposit: import("./dto/deposit-response.dto").DepositResponseDto;
    }>;
    findOne(id: string, user: any): Promise<import("./dto/deposit-response.dto").DepositResponseDto>;
    update(id: string, updateDepositDto: UpdateDepositDto, user: any): Promise<import("./dto/deposit-response.dto").DepositResponseDto>;
    remove(id: string, user: any): Promise<void>;
}
