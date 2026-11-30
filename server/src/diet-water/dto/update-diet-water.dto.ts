import { PartialType } from '@nestjs/swagger';
import { CreateDietWaterDto } from './create-diet-water.dto';

export class UpdateDietWaterDto extends PartialType(CreateDietWaterDto) {}
