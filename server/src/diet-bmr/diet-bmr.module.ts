import { Module } from '@nestjs/common';
import { DietBmrService } from './diet-bmr.service';
import { DietBmrController } from './diet-bmr.controller';

@Module({
  controllers: [DietBmrController],
  providers: [DietBmrService],
})
export class DietBmrModule {}
