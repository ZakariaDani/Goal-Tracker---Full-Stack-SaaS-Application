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
  Query,
} from '@nestjs/common';
import { DepositsService } from './deposits.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';
import { CurrentUser } from '../auth/decorators/user.decorator';

@Controller('api/deposits')
export class DepositsController {
  constructor(private readonly depositsService: DepositsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(ValidationPipe) createDepositDto: CreateDepositDto,
    @CurrentUser() user: any,
  ) {
    return this.depositsService.create(createDepositDto, user.id);
  }

  @Get()
  findAll(@Query('goalId') goalId?: string) {
    return this.depositsService.findAll(goalId);
  }

  @Get('goal/:goalId')
  findByGoal(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @CurrentUser() user: any,
  ) {
    return this.depositsService.findByGoal(goalId, user.id);
  }

  @Get('goal/:goalId/stats')
  getDepositStats(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @CurrentUser() user: any,
  ) {
    return this.depositsService.getDepositStats(goalId, user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.depositsService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateDepositDto: UpdateDepositDto,
    @CurrentUser() user: any,
  ) {
    return this.depositsService.update(id, updateDepositDto, user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.depositsService.remove(id, user.id);
  }
}

