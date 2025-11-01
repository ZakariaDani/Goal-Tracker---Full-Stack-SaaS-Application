import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { SubscriptionsService } from '../subscriptions.service';

@Injectable()
export class PlanLimitGuard implements CanActivate {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) {
      throw new ForbiddenException('User not authenticated');
    }

    const canCreate = await this.subscriptionsService.canCreateGoal(userId);

    if (!canCreate) {
      const limits = await this.subscriptionsService.getPlanLimits(userId);
      throw new ForbiddenException(
        `You have reached the maximum number of goals (${limits.maxGoals}) for your plan. Please upgrade to PRO for unlimited goals.`,
      );
    }

    return true;
  }
}

