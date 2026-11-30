import { PartialType } from '@nestjs/swagger';
import { CreateDietCircumferenceDto } from './create-diet-circumference.dto';

export class UpdateDietCircumferenceDto extends PartialType(CreateDietCircumferenceDto) {}
