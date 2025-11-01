import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  /**
   * Get current active subscription
   * This automatically handles expired subscriptions
   */
  @Get('current')
  async getCurrent(@Request() req: any) {
    return this.subscriptionsService.getOrCreateFreeSubscription(req.user.id);
  }

  /**
   * Force refresh subscription status
   * Checks for expired subscriptions and downgrades if needed
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Request() req: any) {
    const subscription = await this.subscriptionsService.getOrCreateFreeSubscription(req.user.id);
    return {
      message: 'Subscription status refreshed',
      subscription,
    };
  }

  /**
   * Get plan limits for current user
   */
  @Get('limits')
  async getLimits(@Request() req: any) {
    return this.subscriptionsService.getPlanLimits(req.user.id);
  }

  /**
   * Get subscription history
   */
  @Get('history')
  async getHistory(@Request() req: any) {
    return this.subscriptionsService.findAll(req.user.id);
  }

  /**
   * Create/Upgrade subscription
   */
  @Post()
  async create(@Request() req: any, @Body() createSubscriptionDto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(req.user.id, createSubscriptionDto);
  }

  /**
   * Cancel subscription
   */
  @Delete()
  @HttpCode(HttpStatus.OK)
  async cancel(@Request() req: any) {
    return this.subscriptionsService.cancel(req.user.id);
  }

  /**
   * Admin: Get all subscriptions
   */
  @Get('admin/all')
  @Roles('admin')
  async findAll() {
    return this.subscriptionsService.findAllAdmin();
  }

  /**
   * Admin: Get subscription statistics
   */
  @Get('admin/stats')
  @Roles('admin')
  async getStats() {
    return this.subscriptionsService.getStats();
  }

  /**
   * Admin: Expire old subscriptions (can be called via cron)
   */
  @Post('admin/expire')
  @Roles('admin')
  async expireSubscriptions() {
    const count = await this.subscriptionsService.expireSubscriptions();
    return { message: `Expired ${count} subscriptions` };
  }
}

