import { Module } from '@nestjs/common';
import { DietWeightService } from './diet-weight.service';
import { DietWeightController } from './diet-weight.controller';

@Module({
  controllers: [DietWeightController],
  providers: [DietWeightService],
})
export class DietWeightModule {}
