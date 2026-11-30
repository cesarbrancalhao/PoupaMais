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
import { DietCircumferenceService } from './diet-circumference.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDietCircumferenceDto } from './dto/create-diet-circumference.dto';
import { UpdateDietCircumferenceDto } from './dto/update-diet-circumference.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@ApiTags('diet-circumference')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('diet-circumference')
export class DietCircumferenceController {
  constructor(private service: DietCircumferenceService) {}

  private getUserId(req: any): number {
    const id = req.user?.userId;
    if (!id) throw new BadRequestException('Invalid user');
    return id;
  }

  @Post()
  create(@Request() req, @Body() body: CreateDietCircumferenceDto) {
    return this.service.create(this.getUserId(req), body);
  }

  @Get()
  findAll(@Request() req, @Query() paginationQuery: PaginationQueryDto) {
    return this.service.findAll(this.getUserId(req), paginationQuery.page, paginationQuery.limit);
  }

  @Get('lbm/:id')
  calculateLbm(@Param('id') id: string, @Request() req) {
    return this.service.calculateLbm(Number(id), this.getUserId(req));
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(Number(id), this.getUserId(req));
  }

  @Put(':id')
  update(@Param('id') id: string, @Request() req, @Body() body: UpdateDietCircumferenceDto) {
    return this.service.update(Number(id), this.getUserId(req), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.service.remove(Number(id), this.getUserId(req));
  }
}
