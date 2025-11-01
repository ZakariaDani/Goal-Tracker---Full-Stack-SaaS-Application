"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoalsModule = void 0;
const common_1 = require("@nestjs/common");
const goals_service_1 = require("./goals.service");
const goals_controller_1 = require("./goals.controller");
const analytics_service_1 = require("./analytics.service");
const analytics_controller_1 = require("./analytics.controller");
const export_service_1 = require("./export.service");
const export_controller_1 = require("./export.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const subscriptions_module_1 = require("../subscriptions/subscriptions.module");
let GoalsModule = class GoalsModule {
};
exports.GoalsModule = GoalsModule;
exports.GoalsModule = GoalsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, subscriptions_module_1.SubscriptionsModule],
        controllers: [goals_controller_1.GoalsController, analytics_controller_1.AnalyticsController, export_controller_1.ExportController],
        providers: [goals_service_1.GoalsService, analytics_service_1.AnalyticsService, export_service_1.ExportService],
        exports: [goals_service_1.GoalsService],
    })
], GoalsModule);
//# sourceMappingURL=goals.module.js.map