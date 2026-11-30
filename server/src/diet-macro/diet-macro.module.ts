import { Module } from '@nestjs/common';
import { DietMacroService } from './diet-macro.service';
import { DietMacroController } from './diet-macro.controller';

@Module({
  controllers: [DietMacroController],
  providers: [DietMacroService],
})
export class DietMacroModule {}
