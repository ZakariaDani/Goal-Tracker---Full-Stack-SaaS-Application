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
exports.GoalsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const goal_template_dto_1 = require("./dto/goal-template.dto");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
let GoalsService = class GoalsService {
    prisma;
    subscriptionsService;
    constructor(prisma, subscriptionsService) {
        this.prisma = prisma;
        this.subscriptionsService = subscriptionsService;
    }
    async create(createGoalDto, userId) {
        const goal = await this.prisma.goal.create({
            data: {
                ...createGoalDto,
                userId,
            },
            include: {
                deposits: true,
            },
        });
        return this.mapToResponseDto(goal);
    }
    async findAll(userId) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        const maxGoals = planLimits.maxGoals;
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            ...(maxGoals > 0 ? { take: maxGoals } : {}),
        });
        return goals.map((goal) => this.mapToResponseDto(goal));
    }
    async findOne(id, userId) {
        await this.checkGoalAccess(id, userId);
        const goal = await this.prisma.goal.findFirst({
            where: { id, userId },
            include: {
                deposits: {
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
        });
        if (!goal) {
            throw new common_1.NotFoundException(`Goal with ID ${id} not found`);
        }
        return this.mapToResponseDto(goal);
    }
    async update(id, updateGoalDto, userId) {
        await this.checkGoalAccess(id, userId);
        await this.findOne(id, userId);
        const goal = await this.prisma.goal.update({
            where: { id },
            data: updateGoalDto,
            include: {
                deposits: {
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
        });
        return this.mapToResponseDto(goal);
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        await this.prisma.goal.delete({
            where: { id },
        });
    }
    async getStats(id, userId) {
        const goal = await this.findOne(id, userId);
        const totalDeposited = goal.deposits?.reduce((sum, deposit) => sum + deposit.amount, 0) || 0;
        const remainingAmount = Math.max(goal.targetAmount - totalDeposited, 0);
        const progressPercentage = Math.min((totalDeposited / goal.targetAmount) * 100, 100);
        return {
            goalId: goal.id,
            targetAmount: goal.targetAmount,
            totalDeposited,
            remainingAmount,
            progressPercentage: Math.round(progressPercentage * 100) / 100,
            depositsCount: goal.deposits?.length || 0,
            isCompleted: progressPercentage >= 100,
        };
    }
    async getAllStats(userId) {
        const goals = await this.findAll(userId);
        const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
        const totalDeposited = goals.reduce((sum, goal) => sum + (goal.totalDeposited || 0), 0);
        const totalRemaining = Math.max(totalTarget - totalDeposited, 0);
        const completedGoals = goals.filter((goal) => (goal.progressPercentage || 0) >= 100).length;
        return {
            totalGoals: goals.length,
            completedGoals,
            activeGoals: goals.length - completedGoals,
            totalTarget,
            totalDeposited,
            totalRemaining,
            overallProgress: totalTarget > 0
                ? Math.round((totalDeposited / totalTarget) * 100 * 100) / 100
                : 0,
        };
    }
    async getTemplates(userId) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        if (!planLimits.hasGoalTemplates) {
            throw new common_1.ForbiddenException('Goal templates are a PRO feature. Please upgrade to access templates.');
        }
        return goal_template_dto_1.GOAL_TEMPLATES;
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
    mapToResponseDto(goal) {
        const deposits = goal.deposits || [];
        const totalDeposited = deposits.reduce((sum, deposit) => sum + deposit.amount, 0);
        const remainingAmount = Math.max(goal.targetAmount - totalDeposited, 0);
        const progressPercentage = Math.min((totalDeposited / goal.targetAmount) * 100, 100);
        return {
            id: goal.id,
            name: goal.name,
            targetAmount: goal.targetAmount,
            description: goal.description,
            category: goal.category,
            currency: goal.currency,
            createdAt: goal.createdAt,
            updatedAt: goal.updatedAt,
            deposits: deposits.map((deposit) => ({
                id: deposit.id,
                amount: deposit.amount,
                date: deposit.date,
                goalId: deposit.goalId,
                createdAt: deposit.createdAt,
                updatedAt: deposit.updatedAt,
            })),
            totalDeposited: Math.round(totalDeposited * 100) / 100,
            remainingAmount: Math.round(remainingAmount * 100) / 100,
            progressPercentage: Math.round(progressPercentage * 100) / 100,
        };
    }
};
exports.GoalsService = GoalsService;
exports.GoalsService = GoalsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        subscriptions_service_1.SubscriptionsService])
], GoalsService);
//# sourceMappingURL=goals.service.js.map