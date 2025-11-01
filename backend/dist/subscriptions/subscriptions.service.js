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
var SubscriptionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const create_subscription_dto_1 = require("./dto/create-subscription.dto");
const plan_limits_dto_1 = require("./dto/plan-limits.dto");
let SubscriptionsService = SubscriptionsService_1 = class SubscriptionsService {
    prisma;
    logger = new common_1.Logger(SubscriptionsService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getActiveSubscription(userId) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                userId,
                status: 'ACTIVE',
                OR: [
                    { endDate: null },
                    { endDate: { gte: new Date() } },
                ],
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        if (!subscription) {
            return null;
        }
        return this.mapToResponseDto(subscription);
    }
    async getOrCreateFreeSubscription(userId) {
        const subscriptionData = await this.prisma.$transaction(async (tx) => {
            const now = new Date();
            const activeSubscriptions = await tx.subscription.findMany({
                where: {
                    userId,
                    status: 'ACTIVE',
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            let validSubscription = null;
            const expiredIds = [];
            for (const sub of activeSubscriptions) {
                if (sub.endDate === null) {
                    validSubscription = sub;
                    break;
                }
                else if (sub.endDate > now) {
                    validSubscription = sub;
                    break;
                }
                else {
                    expiredIds.push(sub.id);
                }
            }
            if (expiredIds.length > 0) {
                await tx.subscription.updateMany({
                    where: {
                        id: { in: expiredIds },
                    },
                    data: {
                        status: 'EXPIRED',
                    },
                });
                await tx.user.update({
                    where: { id: userId },
                    data: { plan: 'free' },
                });
                this.logger.log(`Auto-downgraded user ${userId} from expired PRO to FREE plan (${expiredIds.length} subscription(s) expired)`);
            }
            if (validSubscription) {
                return validSubscription;
            }
            return await tx.subscription.create({
                data: {
                    userId,
                    planType: 'FREE',
                    status: 'ACTIVE',
                    startDate: new Date(),
                    endDate: null,
                },
            });
        });
        return this.mapToResponseDto(subscriptionData);
    }
    async create(userId, createSubscriptionDto) {
        const { planType, billingCycle, price } = createSubscriptionDto;
        if (planType === create_subscription_dto_1.PlanType.PRO) {
            if (!billingCycle) {
                throw new common_1.BadRequestException('Billing cycle is required for PRO plan');
            }
            if (!price || price <= 0) {
                throw new common_1.BadRequestException('Price is required for PRO plan');
            }
        }
        await this.prisma.subscription.updateMany({
            where: {
                userId,
                status: 'ACTIVE',
            },
            data: {
                status: 'CANCELLED',
                cancelledAt: new Date(),
            },
        });
        let endDate = null;
        if (planType === create_subscription_dto_1.PlanType.PRO && billingCycle) {
            const now = new Date();
            endDate = new Date(now);
            if (billingCycle === create_subscription_dto_1.BillingCycle.MONTHLY) {
                endDate.setMonth(endDate.getMonth() + 1);
            }
            else if (billingCycle === create_subscription_dto_1.BillingCycle.YEARLY) {
                endDate.setFullYear(endDate.getFullYear() + 1);
            }
        }
        const subscription = await this.prisma.subscription.create({
            data: {
                userId,
                planType,
                billingCycle: billingCycle || null,
                status: 'ACTIVE',
                price: price || null,
                startDate: new Date(),
                endDate,
            },
        });
        await this.prisma.user.update({
            where: { id: userId },
            data: { plan: planType.toLowerCase() },
        });
        return this.mapToResponseDto(subscription);
    }
    async cancel(userId) {
        const subscription = await this.getActiveSubscription(userId);
        if (!subscription) {
            throw new common_1.NotFoundException('No active subscription found');
        }
        if (subscription.planType === 'FREE') {
            throw new common_1.BadRequestException('Cannot cancel FREE plan');
        }
        const updated = await this.prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                status: 'CANCELLED',
                cancelledAt: new Date(),
            },
        });
        await this.prisma.user.update({
            where: { id: userId },
            data: { plan: 'free' },
        });
        await this.prisma.subscription.create({
            data: {
                userId,
                planType: 'FREE',
                status: 'ACTIVE',
                startDate: new Date(),
                endDate: null,
            },
        });
        return this.mapToResponseDto(updated);
    }
    async getPlanLimits(userId) {
        const subscription = await this.getOrCreateFreeSubscription(userId);
        return plan_limits_dto_1.PLAN_LIMITS[subscription.planType];
    }
    async canCreateGoal(userId) {
        const limits = await this.getPlanLimits(userId);
        if (limits.maxGoals === -1) {
            return true;
        }
        const goalCount = await this.prisma.goal.count({
            where: { userId },
        });
        return goalCount < limits.maxGoals;
    }
    async findAll(userId) {
        const subscriptions = await this.prisma.subscription.findMany({
            where: { userId },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return subscriptions.map((sub) => this.mapToResponseDto(sub));
    }
    async findAllAdmin() {
        const subscriptions = await this.prisma.subscription.findMany({
            orderBy: {
                createdAt: 'desc',
            },
        });
        return subscriptions.map((sub) => this.mapToResponseDto(sub));
    }
    async getStats() {
        const totalSubscriptions = await this.prisma.subscription.count({
            where: { status: 'ACTIVE' },
        });
        const freeUsers = await this.prisma.subscription.count({
            where: {
                planType: 'FREE',
                status: 'ACTIVE',
            },
        });
        const proUsers = await this.prisma.subscription.count({
            where: {
                planType: 'PRO',
                status: 'ACTIVE',
            },
        });
        const monthlyRevenue = await this.prisma.subscription.aggregate({
            where: {
                planType: 'PRO',
                status: 'ACTIVE',
                billingCycle: 'MONTHLY',
            },
            _sum: {
                price: true,
            },
        });
        const yearlyRevenue = await this.prisma.subscription.aggregate({
            where: {
                planType: 'PRO',
                status: 'ACTIVE',
                billingCycle: 'YEARLY',
            },
            _sum: {
                price: true,
            },
        });
        return {
            total: totalSubscriptions,
            free: freeUsers,
            pro: proUsers,
            monthlyRevenue: monthlyRevenue._sum.price || 0,
            yearlyRevenue: yearlyRevenue._sum.price || 0,
            totalRevenue: (monthlyRevenue._sum.price || 0) + (yearlyRevenue._sum.price || 0),
        };
    }
    async expireSubscriptions() {
        this.logger.log('Running scheduled subscription expiration check...');
        const result = await this.prisma.subscription.updateMany({
            where: {
                status: 'ACTIVE',
                endDate: {
                    lte: new Date(),
                },
            },
            data: {
                status: 'EXPIRED',
            },
        });
        if (result.count > 0) {
            this.logger.log(`Marked ${result.count} subscription(s) as EXPIRED`);
        }
        const expiredSubscriptions = await this.prisma.subscription.findMany({
            where: {
                status: 'EXPIRED',
                endDate: {
                    lte: new Date(),
                },
            },
            select: {
                userId: true,
            },
        });
        let downgraded = 0;
        for (const sub of expiredSubscriptions) {
            await this.prisma.user.update({
                where: { id: sub.userId },
                data: { plan: 'free' },
            });
            await this.prisma.subscription.create({
                data: {
                    userId: sub.userId,
                    planType: 'FREE',
                    status: 'ACTIVE',
                    startDate: new Date(),
                    endDate: null,
                },
            });
            downgraded++;
        }
        if (downgraded > 0) {
            this.logger.log(`Downgraded ${downgraded} user(s) to FREE plan`);
        }
        this.logger.log('Subscription expiration check completed');
        return result.count;
    }
    mapToResponseDto(subscription) {
        return {
            id: subscription.id,
            userId: subscription.userId,
            planType: subscription.planType,
            billingCycle: subscription.billingCycle,
            status: subscription.status,
            startDate: subscription.startDate,
            endDate: subscription.endDate,
            cancelledAt: subscription.cancelledAt,
            price: subscription.price,
            createdAt: subscription.createdAt,
            updatedAt: subscription.updatedAt,
        };
    }
};
exports.SubscriptionsService = SubscriptionsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_MIDNIGHT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionsService.prototype, "expireSubscriptions", null);
exports.SubscriptionsService = SubscriptionsService = SubscriptionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map