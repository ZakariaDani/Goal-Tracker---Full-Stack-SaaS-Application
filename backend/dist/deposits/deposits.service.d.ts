import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';
import { DepositResponseDto } from './dto/deposit-response.dto';
export declare class DepositsService {
    private readonly prisma;
    private readonly subscriptionsService;
    constructor(prisma: PrismaService, subscriptionsService: SubscriptionsService);
    create(createDepositDto: CreateDepositDto, userId: string): Promise<DepositResponseDto>;
    findAll(goalId?: string): Promise<DepositResponseDto[]>;
    findOne(id: string, userId: string): Promise<DepositResponseDto>;
    update(id: string, updateDepositDto: UpdateDepositDto, userId: string): Promise<DepositResponseDto>;
    remove(id: string, userId: string): Promise<void>;
    findByGoal(goalId: string, userId: string): Promise<DepositResponseDto[]>;
    getDepositStats(goalId: string, userId: string): Promise<{
        goalId: string;
        totalDeposits: number;
        totalAmount: number;
        averageDeposit: number;
        lastDeposit: DepositResponseDto;
        firstDeposit: DepositResponseDto;
    }>;
    private checkGoalAccess;
    private mapToResponseDto;
}
