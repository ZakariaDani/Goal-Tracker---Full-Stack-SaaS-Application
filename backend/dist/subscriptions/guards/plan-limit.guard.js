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
exports.PlanLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_service_1 = require("../subscriptions.service");
let PlanLimitGuard = class PlanLimitGuard {
    subscriptionsService;
    constructor(subscriptionsService) {
        this.subscriptionsService = subscriptionsService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const userId = request.user?.id;
        if (!userId) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        const canCreate = await this.subscriptionsService.canCreateGoal(userId);
        if (!canCreate) {
            const limits = await this.subscriptionsService.getPlanLimits(userId);
            throw new common_1.ForbiddenException(`You have reached the maximum number of goals (${limits.maxGoals}) for your plan. Please upgrade to PRO for unlimited goals.`);
        }
        return true;
    }
};
exports.PlanLimitGuard = PlanLimitGuard;
exports.PlanLimitGuard = PlanLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService])
], PlanLimitGuard);
//# sourceMappingURL=plan-limit.guard.js.map