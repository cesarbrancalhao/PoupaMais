import { IsString, IsNumber, IsIn, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SanitizeText } from '../../common/sanitization/sanitize';

export class CreateDietBmrDto {
  @ApiProperty({ example: 30 })
  @IsNumber()
  @Min(1)
  age: number;

  @ApiProperty({ example: 175.0 })
  @IsNumber()
  @Min(0.01)
  height_cm: number;

  @ApiProperty({ example: 75.0 })
  @IsNumber()
  @Min(0.01)
  weight_kg: number;

  @ApiProperty({ example: 'male' })
  @SanitizeText()
  @IsString()
  @IsIn(['male', 'female'])
  gender: string;

  @ApiProperty({ example: 'moderate' })
  @SanitizeText()
  @IsString()
  @IsIn(['sedentary', 'light', 'moderate', 'active', 'very_active'])
  activity_level: string;
}
