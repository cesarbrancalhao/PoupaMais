import { Module } from '@nestjs/common';
import { DietCircumferenceService } from './diet-circumference.service';
import { DietCircumferenceController } from './diet-circumference.controller';

@Module({
  controllers: [DietCircumferenceController],
  providers: [DietCircumferenceService],
})
export class DietCircumferenceModule {}
