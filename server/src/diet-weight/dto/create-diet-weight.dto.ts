import { IsNumber, IsDateString, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDietWeightDto {
  @ApiProperty({ example: 75.5 })
  @IsNumber()
  @Min(0.01)
  weight_kg: number;

  @ApiProperty({ example: '2025-06-14', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;
}
