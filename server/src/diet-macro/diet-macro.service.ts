import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateDietMacroDto } from './dto/create-diet-macro.dto';
import { UpdateDietMacroDto } from './dto/update-diet-macro.dto';

@Injectable()
export class DietMacroService {
  constructor(private databaseService: DatabaseService) {}

  calculateMacros(tdee: number, proteinPct: number, carbsPct: number, fatPct: number) {
    const proteinCal = tdee * (proteinPct / 100);
    const carbsCal = tdee * (carbsPct / 100);
    const fatCal = tdee * (fatPct / 100);

    return {
      protein_g: Math.round((proteinCal / 4) * 10) / 10,
      carbs_g: Math.round((carbsCal / 4) * 10) / 10,
      fat_g: Math.round((fatCal / 9) * 10) / 10,
      protein_cal: Math.round(proteinCal * 10) / 10,
      carbs_cal: Math.round(carbsCal * 10) / 10,
      fat_cal: Math.round(fatCal * 10) / 10,
    };
  }

  async create(userId: number, data: CreateDietMacroDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('User not found');
      }

      const insertResult = await client.query(
        'INSERT INTO diet_macro_split (day_type, protein_pct, carbs_pct, fat_pct, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [data.day_type, data.protein_pct, data.carbs_pct, data.fat_pct, userId],
      );
      const newId = insertResult.rows[0].id;

      const result = await client.query('SELECT * FROM diet_macro_split WHERE id = $1', [newId]);
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findAll(userId: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM diet_macro_split WHERE user_id = $1 ORDER BY id ASC',
      [userId],
    );
    return result.rows;
  }

  async findOne(id: number, userId: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM diet_macro_split WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rows.length === 0) {
      throw new NotFoundException('Macro split not found');
    }
    return result.rows[0];
  }

  async update(id: number, userId: number, data: UpdateDietMacroDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.day_type !== undefined) {
        setClauses.push(`day_type = $${paramIndex++}`);
        values.push(data.day_type);
      }
      if (data.protein_pct !== undefined) {
        setClauses.push(`protein_pct = $${paramIndex++}`);
        values.push(data.protein_pct);
      }
      if (data.carbs_pct !== undefined) {
        setClauses.push(`carbs_pct = $${paramIndex++}`);
        values.push(data.carbs_pct);
      }
      if (data.fat_pct !== undefined) {
        setClauses.push(`fat_pct = $${paramIndex++}`);
        values.push(data.fat_pct);
      }

      if (setClauses.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('No fields to update');
      }

      values.push(id, userId);
      const result = await client.query(
        `UPDATE diet_macro_split SET ${setClauses.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
        values,
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new NotFoundException('Macro split not found');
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

  async remove(id: number, userId: number) {
    const result = await this.databaseService.query(
      'DELETE FROM diet_macro_split WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rowCount === 0) {
      throw new NotFoundException('Macro split not found');
    }
    return { message: 'Macro split deleted successfully' };
  }

  async seedDefaults(userId: number) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('User not found');
      }

      const existing = await client.query(
        'SELECT COUNT(*)::int AS count FROM diet_macro_split WHERE user_id = $1',
        [userId],
      );
      if (Number(existing.rows[0].count) > 0) {
        await client.query('COMMIT');
        client.release();
        return;
      }

      const defaults = [
        { day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 },
        { day_type: 'training_cardio', protein_pct: 40, carbs_pct: 35, fat_pct: 25 },
        { day_type: 'cardio', protein_pct: 35, carbs_pct: 40, fat_pct: 25 },
        { day_type: 'off', protein_pct: 40, carbs_pct: 30, fat_pct: 30 },
      ];

      for (const d of defaults) {
        await client.query(
          'INSERT INTO diet_macro_split (day_type, protein_pct, carbs_pct, fat_pct, user_id) VALUES ($1, $2, $3, $4, $5)',
          [d.day_type, d.protein_pct, d.carbs_pct, d.fat_pct, userId],
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
