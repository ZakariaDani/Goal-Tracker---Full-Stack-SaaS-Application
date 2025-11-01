import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SubscriptionsService } from '../subscriptions.service';
export declare class PlanLimitGuard implements CanActivate {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
