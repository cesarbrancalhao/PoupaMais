import { Module } from '@nestjs/common';
import { DietWaterService } from './diet-water.service';
import { DietWaterController } from './diet-water.controller';

@Module({
  controllers: [DietWaterController],
  providers: [DietWaterService],
})
export class DietWaterModule {}
