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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
let AnalyticsService = class AnalyticsService {
    prisma;
    subscriptionsService;
    constructor(prisma, subscriptionsService) {
        this.prisma = prisma;
        this.subscriptionsService = subscriptionsService;
    }
    async getAdvancedAnalytics(userId) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        if (!planLimits.hasAdvancedAnalytics) {
            throw new common_1.ForbiddenException('Advanced analytics is a PRO feature. Please upgrade to access analytics.');
        }
        const [monthlyTrendsByCurrency, categoryBreakdownByCurrency, goalProgressChart, depositTrendsByCurrency, savingsVelocityByCurrency, predictions,] = await Promise.all([
            this.getMonthlyTrendsByCurrency(userId),
            this.getCategoryBreakdownByCurrency(userId),
            this.getGoalProgressChart(userId),
            this.getDepositTrendsByCurrency(userId),
            this.getSavingsVelocityByCurrency(userId),
            this.getPredictions(userId),
        ]);
        return {
            monthlyTrendsByCurrency,
            categoryBreakdownByCurrency,
            goalProgressChart,
            depositTrendsByCurrency,
            savingsVelocityByCurrency,
            predictions,
        };
    }
    async getMonthlyTrendsByCurrency(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'asc' },
                },
            },
        });
        const goalsByCurrency = new Map();
        goals.forEach(goal => {
            const currency = goal.currency || 'USD';
            if (!goalsByCurrency.has(currency)) {
                goalsByCurrency.set(currency, []);
            }
            goalsByCurrency.get(currency).push(goal);
        });
        const result = [];
        goalsByCurrency.forEach((currencyGoals, currency) => {
            const monthlyMap = new Map();
            currencyGoals.forEach(goal => {
                goal.deposits.forEach((deposit) => {
                    const monthKey = new Date(deposit.date).toISOString().substring(0, 7);
                    if (!monthlyMap.has(monthKey)) {
                        monthlyMap.set(monthKey, { deposited: 0, goals: new Set() });
                    }
                    const data = monthlyMap.get(monthKey);
                    data.deposited += deposit.amount;
                    data.goals.add(goal.id);
                });
            });
            const monthlyData = Array.from(monthlyMap.entries())
                .map(([month, data]) => ({
                month,
                deposited: Math.round(data.deposited * 100) / 100,
                goalCount: data.goals.size,
            }))
                .sort((a, b) => a.month.localeCompare(b.month))
                .slice(-12);
            result.push({ currency, data: monthlyData });
        });
        return result;
    }
    async getMonthlyTrends(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'asc' },
                },
            },
        });
        const monthlyMap = new Map();
        goals.forEach(goal => {
            goal.deposits.forEach(deposit => {
                const monthKey = new Date(deposit.date).toISOString().substring(0, 7);
                if (!monthlyMap.has(monthKey)) {
                    monthlyMap.set(monthKey, { deposited: 0, goals: new Set() });
                }
                const data = monthlyMap.get(monthKey);
                data.deposited += deposit.amount;
                data.goals.add(goal.id);
            });
        });
        const result = [];
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = date.toISOString().substring(0, 7);
            const data = monthlyMap.get(monthKey);
            result.push({
                month: monthKey,
                deposited: data ? Math.round(data.deposited * 100) / 100 : 0,
                goalCount: data ? data.goals.size : 0,
            });
        }
        return result;
    }
    async getCategoryBreakdownByCurrency(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: true,
            },
        });
        const goalsByCurrency = new Map();
        goals.forEach(goal => {
            const currency = goal.currency || 'USD';
            if (!goalsByCurrency.has(currency)) {
                goalsByCurrency.set(currency, []);
            }
            goalsByCurrency.get(currency).push(goal);
        });
        const result = [];
        goalsByCurrency.forEach((currencyGoals, currency) => {
            const categoryMap = new Map();
            currencyGoals.forEach(goal => {
                const category = goal.category || 'Uncategorized';
                const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
                if (!categoryMap.has(category)) {
                    categoryMap.set(category, { count: 0, totalTarget: 0, totalDeposited: 0 });
                }
                const data = categoryMap.get(category);
                data.count++;
                data.totalTarget += goal.targetAmount;
                data.totalDeposited += totalDeposited;
            });
            const categoryData = [];
            const totalTarget = Array.from(categoryMap.values()).reduce((sum, v) => sum + v.totalTarget, 0);
            categoryMap.forEach((data, category) => {
                categoryData.push({
                    category,
                    count: data.count,
                    totalTarget: Math.round(data.totalTarget * 100) / 100,
                    totalDeposited: Math.round(data.totalDeposited * 100) / 100,
                    percentage: totalTarget > 0 ? Math.round((data.totalTarget / totalTarget) * 100 * 100) / 100 : 0,
                });
            });
            result.push({
                currency,
                data: categoryData.sort((a, b) => b.totalTarget - a.totalTarget)
            });
        });
        return result;
    }
    async getCategoryBreakdown(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: true,
            },
        });
        const categoryMap = new Map();
        goals.forEach(goal => {
            const category = goal.category || 'Uncategorized';
            const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
            if (!categoryMap.has(category)) {
                categoryMap.set(category, { count: 0, totalTarget: 0, totalDeposited: 0 });
            }
            const data = categoryMap.get(category);
            data.count++;
            data.totalTarget += goal.targetAmount;
            data.totalDeposited += totalDeposited;
        });
        const result = [];
        const totalTarget = Array.from(categoryMap.values()).reduce((sum, v) => sum + v.totalTarget, 0);
        categoryMap.forEach((data, category) => {
            result.push({
                category,
                count: data.count,
                totalTarget: Math.round(data.totalTarget * 100) / 100,
                totalDeposited: Math.round(data.totalDeposited * 100) / 100,
                percentage: totalTarget > 0 ? Math.round((data.totalTarget / totalTarget) * 100 * 100) / 100 : 0,
            });
        });
        return result.sort((a, b) => b.totalTarget - a.totalTarget);
    }
    async getGoalProgressChart(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });
        return goals.map(goal => {
            const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
            const progressPercentage = Math.min((totalDeposited / goal.targetAmount) * 100, 100);
            return {
                goalId: goal.id,
                goalName: goal.name,
                progressPercentage: Math.round(progressPercentage * 100) / 100,
                totalDeposited: Math.round(totalDeposited * 100) / 100,
                targetAmount: goal.targetAmount,
                currency: goal.currency,
            };
        });
    }
    async getDepositTrendsByCurrency(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'asc' },
                },
            },
        });
        const goalsByCurrency = new Map();
        goals.forEach(goal => {
            const currency = goal.currency || 'USD';
            if (!goalsByCurrency.has(currency)) {
                goalsByCurrency.set(currency, []);
            }
            goalsByCurrency.get(currency).push(goal);
        });
        const result = [];
        goalsByCurrency.forEach((currencyGoals, currency) => {
            const allDeposits = currencyGoals
                .flatMap(goal => goal.deposits)
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            let cumulativeAmount = 0;
            const trends = [];
            allDeposits.forEach(deposit => {
                cumulativeAmount += deposit.amount;
                trends.push({
                    date: deposit.date.toISOString().split('T')[0],
                    amount: Math.round(deposit.amount * 100) / 100,
                    cumulativeAmount: Math.round(cumulativeAmount * 100) / 100,
                });
            });
            result.push({ currency, data: trends });
        });
        return result;
    }
    async getDepositTrends(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'asc' },
                },
            },
        });
        const allDeposits = goals
            .flatMap(goal => goal.deposits)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let cumulativeAmount = 0;
        const trends = [];
        allDeposits.forEach(deposit => {
            cumulativeAmount += deposit.amount;
            trends.push({
                date: deposit.date.toISOString().split('T')[0],
                amount: Math.round(deposit.amount * 100) / 100,
                cumulativeAmount: Math.round(cumulativeAmount * 100) / 100,
            });
        });
        return trends;
    }
    async getSavingsVelocityByCurrency(userId) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    where: {
                        date: {
                            gte: sixtyDaysAgo,
                        },
                    },
                },
            },
        });
        const goalsByCurrency = new Map();
        goals.forEach(goal => {
            const currency = goal.currency || 'USD';
            if (!goalsByCurrency.has(currency)) {
                goalsByCurrency.set(currency, []);
            }
            goalsByCurrency.get(currency).push(goal);
        });
        const result = [];
        goalsByCurrency.forEach((currencyGoals, currency) => {
            const recentDeposits = currencyGoals
                .flatMap(goal => goal.deposits)
                .filter(d => new Date(d.date) >= thirtyDaysAgo);
            const previousDeposits = currencyGoals
                .flatMap(goal => goal.deposits)
                .filter(d => new Date(d.date) < thirtyDaysAgo);
            const recentTotal = recentDeposits.reduce((sum, d) => sum + d.amount, 0);
            const previousTotal = previousDeposits.reduce((sum, d) => sum + d.amount, 0);
            const averageMonthly = Math.round(recentTotal * 100) / 100;
            const changePercentage = previousTotal > 0
                ? Math.round(((recentTotal - previousTotal) / previousTotal) * 100 * 100) / 100
                : 0;
            result.push({
                currency,
                last30Days: averageMonthly,
                previous30Days: Math.round(previousTotal * 100) / 100,
                changePercentage,
                trend: changePercentage > 0 ? 'up' : changePercentage < 0 ? 'down' : 'stable',
            });
        });
        return result;
    }
    async getSavingsVelocity(userId) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
        const [recentDeposits, previousDeposits] = await Promise.all([
            this.prisma.deposit.findMany({
                where: {
                    goal: { userId },
                    date: { gte: thirtyDaysAgo },
                },
            }),
            this.prisma.deposit.findMany({
                where: {
                    goal: { userId },
                    date: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
                },
            }),
        ]);
        const recentTotal = recentDeposits.reduce((sum, d) => sum + d.amount, 0);
        const previousTotal = previousDeposits.reduce((sum, d) => sum + d.amount, 0);
        const averageMonthly = Math.round(recentTotal * 100) / 100;
        const changePercentage = previousTotal > 0
            ? Math.round(((recentTotal - previousTotal) / previousTotal) * 100 * 100) / 100
            : 0;
        return {
            last30Days: averageMonthly,
            previous30Days: Math.round(previousTotal * 100) / 100,
            changePercentage,
            trend: changePercentage > 0 ? 'up' : changePercentage < 0 ? 'down' : 'stable',
        };
    }
    async getPredictions(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'asc' },
                },
            },
        });
        const predictions = goals
            .filter(goal => {
            const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
            return totalDeposited < goal.targetAmount;
        })
            .map(goal => {
            const deposits = goal.deposits;
            const totalDeposited = deposits.reduce((sum, d) => sum + d.amount, 0);
            const remaining = goal.targetAmount - totalDeposited;
            if (deposits.length < 2) {
                return null;
            }
            const sortedDeposits = [...deposits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            const firstDate = new Date(sortedDeposits[0].date);
            const lastDate = new Date(sortedDeposits[sortedDeposits.length - 1].date);
            const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);
            if (daysDiff === 0)
                return null;
            const averagePerDay = totalDeposited / daysDiff;
            const daysToComplete = Math.ceil(remaining / averagePerDay);
            const estimatedCompletion = new Date();
            estimatedCompletion.setDate(estimatedCompletion.getDate() + daysToComplete);
            return {
                goalId: goal.id,
                goalName: goal.name,
                estimatedCompletionDate: estimatedCompletion.toISOString().split('T')[0],
                daysRemaining: daysToComplete,
                averageDepositPerDay: Math.round(averagePerDay * 100) / 100,
                remainingAmount: Math.round(remaining * 100) / 100,
                currency: goal.currency,
            };
        })
            .filter(Boolean);
        return predictions;
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        subscriptions_service_1.SubscriptionsService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map