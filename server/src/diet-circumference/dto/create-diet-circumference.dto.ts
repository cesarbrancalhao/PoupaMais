import { IsNumber, IsDateString, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDietCircumferenceDto {
  @ApiProperty({ example: 38.5 })
  @IsNumber()
  @Min(0.01)
  neck_cm: number;

  @ApiProperty({ example: 85.0 })
  @IsNumber()
  @Min(0.01)
  waist_cm: number;

  @ApiProperty({ example: 100.0, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0.01)
  hip_cm?: number;

  @ApiProperty({ example: 175.0 })
  @IsNumber()
  @Min(0.01)
  height_cm: number;

  @ApiProperty({ example: '2025-06-14', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;
}
