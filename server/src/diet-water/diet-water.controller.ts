import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DietWaterService } from './diet-water.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDietWaterDto } from './dto/create-diet-water.dto';
import { UpdateDietWaterDto } from './dto/update-diet-water.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@ApiTags('diet-water')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('diet-water')
export class DietWaterController {
  constructor(private service: DietWaterService) {}

  private getUserId(req: any): number {
    const id = req.user?.userId;
    if (!id) throw new BadRequestException('Invalid user');
    return id;
  }

  @Post()
  create(@Request() req, @Body() body: CreateDietWaterDto) {
    return this.service.create(this.getUserId(req), body);
  }

  @Get()
  findAll(@Request() req, @Query() paginationQuery: PaginationQueryDto) {
    return this.service.findAll(this.getUserId(req), paginationQuery.page, paginationQuery.limit);
  }

  @Get('daily')
  getDailyTotal(@Request() req, @Query('date') date: string) {
    const d = date || new Date().toISOString().split('T')[0];
    return this.service.getDailyTotal(this.getUserId(req), d);
  }

  @Get('goal')
  getGoal(@Request() req) {
    return this.service.getGoal(this.getUserId(req));
  }

  @Put('goal')
  upsertGoal(@Request() req, @Body() body: { goal_ml: number }) {
    return this.service.upsertGoal(this.getUserId(req), body);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(Number(id), this.getUserId(req));
  }

  @Put(':id')
  update(@Param('id') id: string, @Request() req, @Body() body: UpdateDietWaterDto) {
    return this.service.update(Number(id), this.getUserId(req), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.service.remove(Number(id), this.getUserId(req));
  }
}
