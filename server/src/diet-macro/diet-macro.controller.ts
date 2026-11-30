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
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DietMacroService } from './diet-macro.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDietMacroDto } from './dto/create-diet-macro.dto';
import { UpdateDietMacroDto } from './dto/update-diet-macro.dto';

@ApiTags('diet-macro')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('diet-macro')
export class DietMacroController {
  constructor(private service: DietMacroService) {}

  private getUserId(req: any): number {
    const id = req.user?.userId;
    if (!id) throw new BadRequestException('Invalid user');
    return id;
  }

  @Post()
  create(@Request() req, @Body() body: CreateDietMacroDto) {
    return this.service.create(this.getUserId(req), body);
  }

  @Post('seed')
  seedDefaults(@Request() req) {
    return this.service.seedDefaults(this.getUserId(req));
  }

  @Get()
  findAll(@Request() req) {
    return this.service.findAll(this.getUserId(req));
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(Number(id), this.getUserId(req));
  }

  @Put(':id')
  update(@Param('id') id: string, @Request() req, @Body() body: UpdateDietMacroDto) {
    return this.service.update(Number(id), this.getUserId(req), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.service.remove(Number(id), this.getUserId(req));
  }
}
