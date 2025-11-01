"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionResponseDto = exports.SubscriptionStatus = void 0;
var SubscriptionStatus;
(function (SubscriptionStatus) {
    SubscriptionStatus["ACTIVE"] = "ACTIVE";
    SubscriptionStatus["EXPIRED"] = "EXPIRED";
    SubscriptionStatus["CANCELLED"] = "CANCELLED";
    SubscriptionStatus["TRIAL"] = "TRIAL";
})(SubscriptionStatus || (exports.SubscriptionStatus = SubscriptionStatus = {}));
class SubscriptionResponseDto {
    id;
    userId;
    planType;
    billingCycle;
    status;
    startDate;
    endDate;
    cancelledAt;
    price;
    createdAt;
    updatedAt;
}
exports.SubscriptionResponseDto = SubscriptionResponseDto;
//# sourceMappingURL=subscription-response.dto.js.map