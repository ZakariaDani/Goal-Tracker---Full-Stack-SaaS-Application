"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepositsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
let DepositsService = class DepositsService {
    prisma;
    subscriptionsService;
    constructor(prisma, subscriptionsService) {
        this.prisma = prisma;
        this.subscriptionsService = subscriptionsService;
    }
    async create(createDepositDto, userId) {
        const goal = await this.prisma.goal.findFirst({
            where: {
                id: createDepositDto.goalId,
                userId: userId,
            },
        });
        if (!goal) {
            throw new common_1.NotFoundException(`Goal with ID ${createDepositDto.goalId} not found or you don't have access to it`);
        }
        await this.checkGoalAccess(createDepositDto.goalId, userId);
        const deposit = await this.prisma.deposit.create({
            data: {
                amount: createDepositDto.amount,
                date: new Date(createDepositDto.date),
                goalId: createDepositDto.goalId,
            },
        });
        return this.mapToResponseDto(deposit);
    }
    async findAll(goalId) {
        const where = goalId ? { goalId } : {};
        const deposits = await this.prisma.deposit.findMany({
            where,
            orderBy: {
                date: 'desc',
            },
        });
        return deposits.map((deposit) => this.mapToResponseDto(deposit));
    }
    async findOne(id, userId) {
        const deposit = await this.prisma.deposit.findUnique({
            where: { id },
            include: {
                goal: true,
            },
        });
        if (!deposit) {
            throw new common_1.NotFoundException(`Deposit with ID ${id} not found`);
        }
        if (deposit.goal.userId !== userId) {
            throw new common_1.ForbiddenException(`You don't have access to this deposit`);
        }
        await this.checkGoalAccess(deposit.goalId, userId);
        return this.mapToResponseDto(deposit);
    }
    async update(id, updateDepositDto, userId) {
        const existingDeposit = await this.findOne(id, userId);
        const data = {
            ...updateDepositDto,
        };
        if (updateDepositDto.date) {
            data.date = new Date(updateDepositDto.date);
        }
        const deposit = await this.prisma.deposit.update({
            where: { id },
            data,
        });
        return this.mapToResponseDto(deposit);
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        await this.prisma.deposit.delete({
            where: { id },
        });
    }
    async findByGoal(goalId, userId) {
        const goal = await this.prisma.goal.findFirst({
            where: {
                id: goalId,
                userId: userId,
            },
        });
        if (!goal) {
            throw new common_1.NotFoundException(`Goal with ID ${goalId} not found`);
        }
        await this.checkGoalAccess(goalId, userId);
        return this.findAll(goalId);
    }
    async getDepositStats(goalId, userId) {
        const deposits = await this.findByGoal(goalId, userId);
        const totalAmount = deposits.reduce((sum, deposit) => sum + deposit.amount, 0);
        const sortedDeposits = [...deposits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return {
            goalId,
            totalDeposits: deposits.length,
            totalAmount: Math.round(totalAmount * 100) / 100,
            averageDeposit: deposits.length > 0
                ? Math.round((totalAmount / deposits.length) * 100) / 100
                : 0,
            lastDeposit: deposits[0] || null,
            firstDeposit: sortedDeposits[0] || null,
        };
    }
    async checkGoalAccess(goalId, userId) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        const maxGoals = planLimits.maxGoals;
        if (maxGoals === -1) {
            return;
        }
        const accessibleGoals = await this.prisma.goal.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: maxGoals,
            select: { id: true },
        });
        const accessibleGoalIds = accessibleGoals.map(g => g.id);
        if (!accessibleGoalIds.includes(goalId)) {
            throw new common_1.ForbiddenException(`This goal is not accessible with your current plan. You can access your ${maxGoals} most recent goal(s). Upgrade to PRO for unlimited access to all your goals.`);
        }
    }
    mapToResponseDto(deposit) {
        return {
            id: deposit.id,
            amount: deposit.amount,
            date: deposit.date,
            goalId: deposit.goalId,
            createdAt: deposit.createdAt,
            updatedAt: deposit.updatedAt,
        };
    }
};
exports.DepositsService = DepositsService;
exports.DepositsService = DepositsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        subscriptions_service_1.SubscriptionsService])
], DepositsService);
//# sourceMappingURL=deposits.service.js.map