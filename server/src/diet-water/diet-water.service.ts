import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateDietWaterDto } from './dto/create-diet-water.dto';
import { UpdateDietWaterDto } from './dto/update-diet-water.dto';
import { PaginationResponse } from '../common/dto/pagination.dto';

@Injectable()
export class DietWaterService {
  constructor(private databaseService: DatabaseService) {}

  async create(userId: number, data: CreateDietWaterDto) {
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
        'INSERT INTO diet_water_intake (amount_ml, date, user_id) VALUES ($1, $2, $3) RETURNING id',
        [data.amount_ml, date, userId],
      );
      const newId = insertResult.rows[0].id;

      const result = await client.query('SELECT * FROM diet_water_intake WHERE id = $1', [newId]);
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
      'SELECT * FROM diet_water_intake WHERE user_id = $1 ORDER BY date DESC, id DESC LIMIT $2 OFFSET $3',
      [userId, safeLimit, offset],
    );

    const countQuery = await this.databaseService.query(
      'SELECT COUNT(*)::int AS count FROM diet_water_intake WHERE user_id = $1',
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
      'SELECT * FROM diet_water_intake WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rows.length === 0) {
      throw new NotFoundException('Water intake entry not found');
    }
    return result.rows[0];
  }

  async update(id: number, userId: number, data: UpdateDietWaterDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.amount_ml !== undefined) {
        setClauses.push(`amount_ml = $${paramIndex++}`);
        values.push(data.amount_ml);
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
        `UPDATE diet_water_intake SET ${setClauses.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
        values,
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new NotFoundException('Water intake entry not found');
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
      'DELETE FROM diet_water_intake WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rowCount === 0) {
      throw new NotFoundException('Water intake entry not found');
    }
    return { message: 'Water intake entry deleted successfully' };
  }

  async getDailyTotal(userId: number, date: string) {
    const result = await this.databaseService.query(
      'SELECT COALESCE(SUM(amount_ml), 0)::int AS total_ml FROM diet_water_intake WHERE user_id = $1 AND date = $2',
      [userId, date],
    );
    return { total_ml: Number(result.rows[0].total_ml) };
  }

  async upsertGoal(userId: number, data: { goal_ml: number }) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('User not found');
      }

      const existing = await client.query('SELECT id FROM diet_water_goal WHERE user_id = $1', [
        userId,
      ]);

      let result;
      if (existing.rows.length > 0) {
        result = await client.query(
          'UPDATE diet_water_goal SET goal_ml = $1 WHERE user_id = $2 RETURNING *',
          [data.goal_ml, userId],
        );
      } else {
        result = await client.query(
          'INSERT INTO diet_water_goal (goal_ml, user_id) VALUES ($1, $2) RETURNING *',
          [data.goal_ml, userId],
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

  async getGoal(userId: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM diet_water_goal WHERE user_id = $1',
      [userId],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }
}
