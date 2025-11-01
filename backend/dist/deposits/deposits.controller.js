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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepositsController = void 0;
const common_1 = require("@nestjs/common");
const deposits_service_1 = require("./deposits.service");
const create_deposit_dto_1 = require("./dto/create-deposit.dto");
const update_deposit_dto_1 = require("./dto/update-deposit.dto");
const user_decorator_1 = require("../auth/decorators/user.decorator");
let DepositsController = class DepositsController {
    depositsService;
    constructor(depositsService) {
        this.depositsService = depositsService;
    }
    create(createDepositDto, user) {
        return this.depositsService.create(createDepositDto, user.id);
    }
    findAll(goalId) {
        return this.depositsService.findAll(goalId);
    }
    findByGoal(goalId, user) {
        return this.depositsService.findByGoal(goalId, user.id);
    }
    getDepositStats(goalId, user) {
        return this.depositsService.getDepositStats(goalId, user.id);
    }
    findOne(id, user) {
        return this.depositsService.findOne(id, user.id);
    }
    update(id, updateDepositDto, user) {
        return this.depositsService.update(id, updateDepositDto, user.id);
    }
    remove(id, user) {
        return this.depositsService.remove(id, user.id);
    }
};
exports.DepositsController = DepositsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_deposit_dto_1.CreateDepositDto, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('goalId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('goal/:goalId'),
    __param(0, (0, common_1.Param)('goalId', common_1.ParseUUIDPipe)),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "findByGoal", null);
__decorate([
    (0, common_1.Get)('goal/:goalId/stats'),
    __param(0, (0, common_1.Param)('goalId', common_1.ParseUUIDPipe)),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "getDepositStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)(common_1.ValidationPipe)),
    __param(2, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_deposit_dto_1.UpdateDepositDto, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DepositsController.prototype, "remove", null);
exports.DepositsController = DepositsController = __decorate([
    (0, common_1.Controller)('api/deposits'),
    __metadata("design:paramtypes", [deposits_service_1.DepositsService])
], DepositsController);
//# sourceMappingURL=deposits.controller.js.map