export interface GoalTemplate {
    id: string;
    name: string;
    description: string;
    category: string;
    targetAmount: number;
    icon: string;
    suggestedMonthlyDeposit?: number;
}
export declare const GOAL_TEMPLATES: GoalTemplate[];
