import { PartialType } from '@nestjs/swagger';
import { CreateDietBmrDto } from './create-diet-bmr.dto';

export class UpdateDietBmrDto extends PartialType(CreateDietBmrDto) {}
