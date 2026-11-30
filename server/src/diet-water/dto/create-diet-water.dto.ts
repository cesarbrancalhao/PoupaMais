import { IsNumber, IsDateString, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDietWaterDto {
  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(1)
  amount_ml: number;

  @ApiProperty({ example: '2025-06-14', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;
}
