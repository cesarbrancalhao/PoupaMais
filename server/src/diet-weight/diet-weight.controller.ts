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
import { DietWeightService } from './diet-weight.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDietWeightDto } from './dto/create-diet-weight.dto';
import { UpdateDietWeightDto } from './dto/update-diet-weight.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@ApiTags('diet-weight')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('diet-weight')
export class DietWeightController {
  constructor(private service: DietWeightService) {}

  private getUserId(req: any): number {
    const id = req.user?.userId;
    if (!id) throw new BadRequestException('Invalid user');
    return id;
  }

  @Post()
  create(@Request() req, @Body() body: CreateDietWeightDto) {
    return this.service.create(this.getUserId(req), body);
  }

  @Get()
  findAll(@Request() req, @Query() paginationQuery: PaginationQueryDto) {
    return this.service.findAll(this.getUserId(req), paginationQuery.page, paginationQuery.limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(Number(id), this.getUserId(req));
  }

  @Put(':id')
  update(@Param('id') id: string, @Request() req, @Body() body: UpdateDietWeightDto) {
    return this.service.update(Number(id), this.getUserId(req), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.service.remove(Number(id), this.getUserId(req));
  }
}
