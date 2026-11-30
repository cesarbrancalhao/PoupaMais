import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DietBmrService } from './diet-bmr.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDietBmrDto } from './dto/create-diet-bmr.dto';

@ApiTags('diet-bmr')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('diet-bmr')
export class DietBmrController {
  constructor(private service: DietBmrService) {}

  private getUserId(req: any): number {
    const id = req.user?.userId;
    if (!id) throw new BadRequestException('Invalid user');
    return id;
  }

  @Get()
  get(@Request() req) {
    return this.service.get(this.getUserId(req));
  }

  @Get('calculate')
  calculate(@Request() req) {
    return this.service.getCalculation(this.getUserId(req));
  }

  @Put()
  upsert(@Request() req, @Body() body: CreateDietBmrDto) {
    return this.service.upsert(this.getUserId(req), body);
  }
}
