import { IsString, IsNumber, IsIn, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SanitizeText } from '../../common/sanitization/sanitize';

export class CreateDietMacroDto {
  @ApiProperty({ example: 'training' })
  @SanitizeText()
  @IsString()
  @IsIn(['training', 'training_cardio', 'cardio', 'off'])
  day_type: string;

  @ApiProperty({ example: 40 })
  @IsNumber()
  @Min(0)
  @Max(100)
  protein_pct: number;

  @ApiProperty({ example: 40 })
  @IsNumber()
  @Min(0)
  @Max(100)
  carbs_pct: number;

  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(0)
  @Max(100)
  fat_pct: number;
}
