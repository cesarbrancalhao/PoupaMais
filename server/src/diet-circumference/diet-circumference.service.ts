import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateDietCircumferenceDto } from './dto/create-diet-circumference.dto';
import { UpdateDietCircumferenceDto } from './dto/update-diet-circumference.dto';
import { PaginationResponse } from '../common/dto/pagination.dto';

@Injectable()
export class DietCircumferenceService {
  constructor(private databaseService: DatabaseService) {}

  async create(userId: number, data: CreateDietCircumferenceDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('User not found');
      }

      const date = data.date || new Date().toISOString().split('T')[0];
      const insertResult = await client.query(
        'INSERT INTO diet_circumference (neck_cm, waist_cm, hip_cm, height_cm, date, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [data.neck_cm, data.waist_cm, data.hip_cm ?? null, data.height_cm, date, userId],
      );
      const newId = insertResult.rows[0].id;

      const result = await client.query('SELECT * FROM diet_circumference WHERE id = $1', [newId]);
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findAll(userId: number, page = 1, limit = 20): Promise<PaginationResponse<any>> {
    const safeLimit = Math.min(Math.max(1, limit), 2000);
    const offset = (Math.max(1, page) - 1) * safeLimit;

    const dataQuery = await this.databaseService.query(
      'SELECT * FROM diet_circumference WHERE user_id = $1 ORDER BY date ASC, id ASC LIMIT $2 OFFSET $3',
      [userId, safeLimit, offset],
    );

    const countQuery = await this.databaseService.query(
      'SELECT COUNT(*)::int AS count FROM diet_circumference WHERE user_id = $1',
      [userId],
    );

    const total = Number(countQuery.rows[0]?.count ?? 0);
    return {
      data: dataQuery.rows,
      pagination: {
        page,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findOne(id: number, userId: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM diet_circumference WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rows.length === 0) {
      throw new NotFoundException('Circumference entry not found');
    }
    return result.rows[0];
  }

  async update(id: number, userId: number, data: UpdateDietCircumferenceDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.neck_cm !== undefined) {
        setClauses.push(`neck_cm = $${paramIndex++}`);
        values.push(data.neck_cm);
      }
      if (data.waist_cm !== undefined) {
        setClauses.push(`waist_cm = $${paramIndex++}`);
        values.push(data.waist_cm);
      }
      if (data.hip_cm !== undefined) {
        setClauses.push(`hip_cm = $${paramIndex++}`);
        values.push(data.hip_cm);
      }
      if (data.height_cm !== undefined) {
        setClauses.push(`height_cm = $${paramIndex++}`);
        values.push(data.height_cm);
      }
      if (data.date !== undefined) {
        setClauses.push(`date = $${paramIndex++}`);
        values.push(data.date);
      }

      if (setClauses.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('No fields to update');
      }

      values.push(id, userId);
      const result = await client.query(
        `UPDATE diet_circumference SET ${setClauses.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
        values,
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new NotFoundException('Circumference entry not found');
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
      'DELETE FROM diet_circumference WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rowCount === 0) {
      throw new NotFoundException('Circumference entry not found');
    }
    return { message: 'Circumference entry deleted successfully' };
  }

  async calculateLbm(id: number, userId: number) {
    const entry = await this.findOne(id, userId);
    const neck = Number(entry.neck_cm);
    const waist = Number(entry.waist_cm);
    const hip = Number(entry.hip_cm);
    const height = Number(entry.height_cm);

    let bodyFatPct: number;
    if (hip && hip > 0) {
      bodyFatPct = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(height) - 78.387;
    } else {
      bodyFatPct = 86.01 * Math.log10(waist - neck) - 70.041 * Math.log10(height) + 36.76;
    }

    const weightKg = null;
    const lbmKg = null;

    return {
      body_fat_pct: Math.round(bodyFatPct * 10) / 10,
      formula: hip && hip > 0 ? 'US Navy (female)' : 'US Navy (male)',
      neck_cm: neck,
      waist_cm: waist,
      hip_cm: hip,
      height_cm: height,
    };
  }
}
