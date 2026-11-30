import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateDietWeightDto } from '../src/diet-weight/dto/create-diet-weight.dto';
import { CreateDietCircumferenceDto } from '../src/diet-circumference/dto/create-diet-circumference.dto';
import { CreateDietBmrDto } from '../src/diet-bmr/dto/create-diet-bmr.dto';
import { CreateDietMacroDto } from '../src/diet-macro/dto/create-diet-macro.dto';
import { CreateDietWaterDto } from '../src/diet-water/dto/create-diet-water.dto';

describe('Diet DTO Field Name Compatibility', () => {
  describe('CreateDietWeightDto', () => {
    it('should accept English field names', async () => {
      const dto = plainToInstance(CreateDietWeightDto, {
        weight_kg: 75.5,
        date: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject Portuguese field names', async () => {
      const dto = plainToInstance(CreateDietWeightDto, {
        peso_kg: 75.5,
        data: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('CreateDietCircumferenceDto', () => {
    it('should accept English field names', async () => {
      const dto = plainToInstance(CreateDietCircumferenceDto, {
        neck_cm: 38.5,
        waist_cm: 85.0,
        hip_cm: 100.0,
        height_cm: 175.0,
        date: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject Portuguese field names', async () => {
      const dto = plainToInstance(CreateDietCircumferenceDto, {
        pescoco_cm: 38.5,
        cintura_cm: 85.0,
        quadril_cm: 100.0,
        altura_cm: 175.0,
        data: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('CreateDietBmrDto', () => {
    it('should accept English field names', async () => {
      const dto = plainToInstance(CreateDietBmrDto, {
        age: 30,
        height_cm: 175.0,
        weight_kg: 75.0,
        gender: 'male',
        activity_level: 'moderate',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject Portuguese field names', async () => {
      const dto = plainToInstance(CreateDietBmrDto, {
        idade: 30,
        altura_cm: 175.0,
        peso_kg: 75.0,
        genero: 'masculino',
        nivel_atividade: 'moderado',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should sanitize HTML from string fields', async () => {
      const dto = plainToInstance(CreateDietBmrDto, {
        age: 30,
        height_cm: 175.0,
        weight_kg: 75.0,
        gender: '<script>alert(1)</script>male',
        activity_level: 'moderate',
      });
      await validate(dto);
      expect(dto.gender).toBe('male');
    });
  });

  describe('CreateDietMacroDto', () => {
    it('should accept English field names', async () => {
      const dto = plainToInstance(CreateDietMacroDto, {
        day_type: 'training',
        protein_pct: 40,
        carbs_pct: 40,
        fat_pct: 20,
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject Portuguese field names', async () => {
      const dto = plainToInstance(CreateDietMacroDto, {
        tipo_dia: 'treino',
        proteina_pct: 40,
        carboidrato_pct: 40,
        gordura_pct: 20,
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should sanitize HTML from day_type', async () => {
      const dto = plainToInstance(CreateDietMacroDto, {
        day_type: '<b>training</b>',
        protein_pct: 40,
        carbs_pct: 40,
        fat_pct: 20,
      });
      await validate(dto);
      expect(dto.day_type).toBe('training');
    });
  });

  describe('CreateDietWaterDto', () => {
    it('should accept English field names', async () => {
      const dto = plainToInstance(CreateDietWaterDto, {
        amount_ml: 500,
        date: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject Portuguese field names', async () => {
      const dto = plainToInstance(CreateDietWaterDto, {
        quantidade_ml: 500,
        data: '2025-06-14',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
