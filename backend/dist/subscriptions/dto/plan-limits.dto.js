"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_LIMITS = exports.PlanLimitsDto = void 0;
class PlanLimitsDto {
    maxGoals;
    hasAdvancedAnalytics;
    hasExportFeature;
    hasGoalTemplates;
    hasPrioritySupport;
}
exports.PlanLimitsDto = PlanLimitsDto;
exports.PLAN_LIMITS = {
    FREE: {
        maxGoals: 3,
        hasAdvancedAnalytics: false,
        hasExportFeature: false,
        hasGoalTemplates: false,
        hasPrioritySupport: false,
    },
    PRO: {
        maxGoals: -1,
        hasAdvancedAnalytics: true,
        hasExportFeature: true,
        hasGoalTemplates: true,
        hasPrioritySupport: true,
    },
};
//# sourceMappingURL=plan-limits.dto.js.map