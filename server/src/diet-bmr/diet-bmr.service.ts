import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateDietBmrDto } from './dto/create-diet-bmr.dto';
import { UpdateDietBmrDto } from './dto/update-diet-bmr.dto';

@Injectable()
export class DietBmrService {
  constructor(private databaseService: DatabaseService) {}

  calculateBmr(weightKg: number, heightCm: number, age: number, gender: string): number {
    const w = weightKg;
    const h = heightCm;
    const a = age;

    if (gender === 'male') {
      return Math.round((10 * w + 6.25 * h - 5 * a + 5) * 10) / 10;
    }
    return Math.round((10 * w + 6.25 * h - 5 * a - 161) * 10) / 10;
  }

  calculateTdee(bmr: number, activityLevel: string): number {
    const multipliers: Record<string, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };
    const multiplier = multipliers[activityLevel] ?? 1.2;
    return Math.round(bmr * multiplier * 10) / 10;
  }

  async upsert(userId: number, data: CreateDietBmrDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('User not found');
      }

      const existing = await client.query('SELECT id FROM diet_bmr_params WHERE user_id = $1', [
        userId,
      ]);

      let result;
      if (existing.rows.length > 0) {
        result = await client.query(
          `UPDATE diet_bmr_params SET age = $1, height_cm = $2, weight_kg = $3, gender = $4, activity_level = $5, updated_at = NOW()
           WHERE user_id = $6 RETURNING *`,
          [data.age, data.height_cm, data.weight_kg, data.gender, data.activity_level, userId],
        );
      } else {
        result = await client.query(
          `INSERT INTO diet_bmr_params (age, height_cm, weight_kg, gender, activity_level, user_id)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
          [data.age, data.height_cm, data.weight_kg, data.gender, data.activity_level, userId],
        );
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async get(userId: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM diet_bmr_params WHERE user_id = $1',
      [userId],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getCalculation(userId: number) {
    const params = await this.get(userId);
    if (!params) return null;

    const bmr = this.calculateBmr(
      Number(params.weight_kg),
      Number(params.height_cm),
      Number(params.age),
      params.gender,
    );
    const tdee = this.calculateTdee(bmr, params.activity_level);

    return {
      bmr,
      tdee,
      age: params.age,
      height_cm: Number(params.height_cm),
      weight_kg: Number(params.weight_kg),
      gender: params.gender,
      activity_level: params.activity_level,
    };
  }
}
