import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { CurrentUser } from '../auth/decorators/user.decorator';
import { PlanLimitGuard } from '../subscriptions/guards/plan-limit.guard';
import { GOAL_TEMPLATES } from './dto/goal-template.dto';

@Controller('api/goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post()
  @UseGuards(PlanLimitGuard)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(ValidationPipe) createGoalDto: CreateGoalDto,
    @CurrentUser() user: any,
  ) {
    return this.goalsService.create(createGoalDto, user.id);
  }

  @Get('templates')
  getTemplates(@CurrentUser() user: any) {
    // PRO feature - check if user has access
    return this.goalsService.getTemplates(user.id);
  }

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.goalsService.findAll(user.id);
  }

  @Get('stats')
  getAllStats(@CurrentUser() user: any) {
    return this.goalsService.getAllStats(user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.goalsService.findOne(id, user.id);
  }

  @Get(':id/stats')
  getStats(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.goalsService.getStats(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateGoalDto: UpdateGoalDto,
    @CurrentUser() user: any,
  ) {
    return this.goalsService.update(id, updateGoalDto, user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.goalsService.remove(id, user.id);
  }
}

