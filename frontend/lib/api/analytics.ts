import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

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

export interface Prediction {
  goalId: string;
  goalName: string;
  estimatedCompletionDate: string;
  daysRemaining: number;
  averageDepositPerDay: number;
  remainingAmount: number;
  currency?: string;
}

export interface AdvancedAnalytics {
  monthlyTrendsByCurrency: MonthlyDataByCurrency[];
  categoryBreakdownByCurrency: CategoryBreakdownByCurrency[];
  goalProgressChart: GoalProgress[];
  depositTrendsByCurrency: DepositTrendByCurrency[];
  savingsVelocityByCurrency: SavingsVelocityByCurrency[];
  predictions: Prediction[];
}

export async function getAdvancedAnalytics(token: string): Promise<AdvancedAnalytics> {
  const response = await axios.get(`${API_BASE_URL}/analytics`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

