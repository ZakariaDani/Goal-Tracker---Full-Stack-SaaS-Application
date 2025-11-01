export class PlanLimitsDto {
  maxGoals: number;
  hasAdvancedAnalytics: boolean;
  hasExportFeature: boolean;
  hasGoalTemplates: boolean;
  hasPrioritySupport: boolean;
}

export const PLAN_LIMITS = {
  FREE: {
    maxGoals: 3,
    hasAdvancedAnalytics: false,
    hasExportFeature: false,
    hasGoalTemplates: false,
    hasPrioritySupport: false,
  },
  PRO: {
    maxGoals: -1, // unlimited
    hasAdvancedAnalytics: true,
    hasExportFeature: true,
    hasGoalTemplates: true,
    hasPrioritySupport: true,
  },
};

