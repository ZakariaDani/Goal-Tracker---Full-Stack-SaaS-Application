import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export interface GoalTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  targetAmount: number;
  icon: string;
  suggestedMonthlyDeposit?: number;
}

export async function getGoalTemplates(token: string): Promise<GoalTemplate[]> {
  const response = await axios.get(`${API_BASE_URL}/goals/templates`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

