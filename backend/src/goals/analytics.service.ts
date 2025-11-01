import {
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

export interface MonthlyData {
  month: string;
  deposited: number;
  goalCount: number;
}

export interface MonthlyDataByCurrency {
  currency: string;
  data: MonthlyData[];
}

export interface CategoryBreakdown {
  category: string;
  count: number;
  totalTarget: number;
  totalDeposited: number;
  percentage: number;
}

export interface CategoryBreakdownByCurrency {
  currency: string;
  data: CategoryBreakdown[];
}

export interface GoalProgress {
  goalId: string;
  goalName: string;
  progressPercentage: number;
  totalDeposited: number;
  targetAmount: number;
  currency?: string;
}

export interface DepositTrend {
  date: string;
  amount: number;
  cumulativeAmount: number;
}

export interface DepositTrendByCurrency {
  currency: string;
  data: DepositTrend[];
}

export interface SavingsVelocityByCurrency {
  currency: string;
  last30Days: number;
  previous30Days: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
}

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  async getAdvancedAnalytics(userId: string) {
    // Check if user has PRO plan
    const planLimits = await this.subscriptionsService.getPlanLimits(userId);
    
    if (!planLimits.hasAdvancedAnalytics) {
      throw new ForbiddenException(
        'Advanced analytics is a PRO feature. Please upgrade to access analytics.',
      );
    }

    const [
      monthlyTrendsByCurrency,
      categoryBreakdownByCurrency,
      goalProgressChart,
      depositTrendsByCurrency,
      savingsVelocityByCurrency,
      predictions,
    ] = await Promise.all([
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

  private async getMonthlyTrendsByCurrency(userId: string): Promise<MonthlyDataByCurrency[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: {
          orderBy: { date: 'asc' },
        },
      },
    });

    // Group goals by currency
    const goalsByCurrency = new Map<string, any[]>();
    goals.forEach(goal => {
      const currency = (goal as any).currency || 'USD';
      if (!goalsByCurrency.has(currency)) {
        goalsByCurrency.set(currency, []);
      }
      goalsByCurrency.get(currency)!.push(goal);
    });

    // Calculate monthly trends for each currency
    const result: MonthlyDataByCurrency[] = [];
    goalsByCurrency.forEach((currencyGoals, currency) => {
      const monthlyMap = new Map<string, { deposited: number; goals: Set<string> }>();

      currencyGoals.forEach(goal => {
        goal.deposits.forEach((deposit: any) => {
          const monthKey = new Date(deposit.date).toISOString().substring(0, 7);
          
          if (!monthlyMap.has(monthKey)) {
            monthlyMap.set(monthKey, { deposited: 0, goals: new Set() });
          }
          
          const data = monthlyMap.get(monthKey)!;
          data.deposited += deposit.amount;
          data.goals.add(goal.id);
        });
      });

      const monthlyData: MonthlyData[] = Array.from(monthlyMap.entries())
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

  private async getMonthlyTrends(userId: string): Promise<MonthlyData[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: {
          orderBy: { date: 'asc' },
        },
      },
    });

    const monthlyMap = new Map<string, { deposited: number; goals: Set<string> }>();

    goals.forEach(goal => {
      goal.deposits.forEach(deposit => {
        const monthKey = new Date(deposit.date).toISOString().substring(0, 7); // YYYY-MM
        
        if (!monthlyMap.has(monthKey)) {
          monthlyMap.set(monthKey, { deposited: 0, goals: new Set() });
        }
        
        const data = monthlyMap.get(monthKey)!;
        data.deposited += deposit.amount;
        data.goals.add(goal.id);
      });
    });

    // Get last 12 months
    const result: MonthlyData[] = [];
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

  private async getCategoryBreakdownByCurrency(userId: string): Promise<CategoryBreakdownByCurrency[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: true,
      },
    });

    // Group goals by currency
    const goalsByCurrency = new Map<string, any[]>();
    goals.forEach(goal => {
      const currency = (goal as any).currency || 'USD';
      if (!goalsByCurrency.has(currency)) {
        goalsByCurrency.set(currency, []);
      }
      goalsByCurrency.get(currency)!.push(goal);
    });

    // Calculate category breakdown for each currency
    const result: CategoryBreakdownByCurrency[] = [];
    goalsByCurrency.forEach((currencyGoals, currency) => {
      const categoryMap = new Map<string, { count: number; totalTarget: number; totalDeposited: number }>();

      currencyGoals.forEach(goal => {
        const category = goal.category || 'Uncategorized';
        const totalDeposited = goal.deposits.reduce((sum: number, d: any) => sum + d.amount, 0);

        if (!categoryMap.has(category)) {
          categoryMap.set(category, { count: 0, totalTarget: 0, totalDeposited: 0 });
        }

        const data = categoryMap.get(category)!;
        data.count++;
        data.totalTarget += goal.targetAmount;
        data.totalDeposited += totalDeposited;
      });

      const categoryData: CategoryBreakdown[] = [];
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

  private async getCategoryBreakdown(userId: string): Promise<CategoryBreakdown[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: true,
      },
    });

    const categoryMap = new Map<string, { count: number; totalTarget: number; totalDeposited: number }>();

    goals.forEach(goal => {
      const category = goal.category || 'Uncategorized';
      const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);

      if (!categoryMap.has(category)) {
        categoryMap.set(category, { count: 0, totalTarget: 0, totalDeposited: 0 });
      }

      const data = categoryMap.get(category)!;
      data.count++;
      data.totalTarget += goal.targetAmount;
      data.totalDeposited += totalDeposited;
    });

    const result: CategoryBreakdown[] = [];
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

  private async getGoalProgressChart(userId: string): Promise<GoalProgress[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10, // Top 10 recent goals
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
        currency: (goal as any).currency,
      };
    });
  }

  private async getDepositTrendsByCurrency(userId: string): Promise<DepositTrendByCurrency[]> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: {
        deposits: {
          orderBy: { date: 'asc' },
        },
      },
    });

    // Group goals by currency
    const goalsByCurrency = new Map<string, any[]>();
    goals.forEach(goal => {
      const currency = (goal as any).currency || 'USD';
      if (!goalsByCurrency.has(currency)) {
        goalsByCurrency.set(currency, []);
      }
      goalsByCurrency.get(currency)!.push(goal);
    });

    // Calculate deposit trends for each currency
    const result: DepositTrendByCurrency[] = [];
    goalsByCurrency.forEach((currencyGoals, currency) => {
      const allDeposits = currencyGoals
        .flatMap(goal => goal.deposits)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let cumulativeAmount = 0;
      const trends: DepositTrend[] = [];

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

  private async getDepositTrends(userId: string): Promise<DepositTrend[]> {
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
    const trends: DepositTrend[] = [];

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

  private async getSavingsVelocityByCurrency(userId: string): Promise<SavingsVelocityByCurrency[]> {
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

    // Group goals by currency
    const goalsByCurrency = new Map<string, any[]>();
    goals.forEach(goal => {
      const currency = (goal as any).currency || 'USD';
      if (!goalsByCurrency.has(currency)) {
        goalsByCurrency.set(currency, []);
      }
      goalsByCurrency.get(currency)!.push(goal);
    });

    // Calculate savings velocity for each currency
    const result: SavingsVelocityByCurrency[] = [];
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

  private async getSavingsVelocity(userId: string) {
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

  private async getPredictions(userId: string) {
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
        return totalDeposited < goal.targetAmount; // Only incomplete goals
      })
      .map(goal => {
        const deposits = goal.deposits;
        const totalDeposited = deposits.reduce((sum, d) => sum + d.amount, 0);
        const remaining = goal.targetAmount - totalDeposited;

        if (deposits.length < 2) {
          return null; // Not enough data
        }

        // Calculate average deposit amount and frequency
        const sortedDeposits = [...deposits].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        const firstDate = new Date(sortedDeposits[0].date);
        const lastDate = new Date(sortedDeposits[sortedDeposits.length - 1].date);
        const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);
        
        if (daysDiff === 0) return null;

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
          currency: (goal as any).currency,
        };
      })
      .filter(Boolean);

    return predictions;
  }
}

