import { PartialType } from '@nestjs/swagger';
import { CreateDietMacroDto } from './create-diet-macro.dto';

export class UpdateDietMacroDto extends PartialType(CreateDietMacroDto) {}
