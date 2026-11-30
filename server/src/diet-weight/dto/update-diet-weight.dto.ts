import { PartialType } from '@nestjs/swagger';
import { CreateDietWeightDto } from './create-diet-weight.dto';

export class UpdateDietWeightDto extends PartialType(CreateDietWeightDto) {}
