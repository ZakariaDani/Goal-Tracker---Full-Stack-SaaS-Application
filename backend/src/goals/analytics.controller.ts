import {
  Controller,
  Get,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { CurrentUser } from '../auth/decorators/user.decorator';

@Controller('api/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  getAdvancedAnalytics(@CurrentUser() user: any) {
    return this.analyticsService.getAdvancedAnalytics(user.id);
  }
}

