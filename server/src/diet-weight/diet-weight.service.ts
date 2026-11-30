import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateDietWeightDto } from './dto/create-diet-weight.dto';
import { UpdateDietWeightDto } from './dto/update-diet-weight.dto';
import { PaginationResponse } from '../common/dto/pagination.dto';

@Injectable()
export class DietWeightService {
  constructor(private databaseService: DatabaseService) {}

  async create(userId: number, data: CreateDietWeightDto) {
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
        'INSERT INTO diet_weight (weight_kg, date, user_id) VALUES ($1, $2, $3) RETURNING id',
        [data.weight_kg, date, userId],
      );
      const newId = insertResult.rows[0].id;

      const result = await client.query('SELECT * FROM diet_weight WHERE id = $1', [newId]);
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
      'SELECT * FROM diet_weight WHERE user_id = $1 ORDER BY date ASC, id ASC LIMIT $2 OFFSET $3',
      [userId, safeLimit, offset],
    );

    const countQuery = await this.databaseService.query(
      'SELECT COUNT(*)::int AS count FROM diet_weight WHERE user_id = $1',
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
      'SELECT * FROM diet_weight WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rows.length === 0) {
      throw new NotFoundException('Weight entry not found');
    }
    return result.rows[0];
  }

  async update(id: number, userId: number, data: UpdateDietWeightDto) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.weight_kg !== undefined) {
        setClauses.push(`weight_kg = $${paramIndex++}`);
        values.push(data.weight_kg);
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
        `UPDATE diet_weight SET ${setClauses.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
        values,
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new NotFoundException('Weight entry not found');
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
      'DELETE FROM diet_weight WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    if (result.rowCount === 0) {
      throw new NotFoundException('Weight entry not found');
    }
    return { message: 'Weight entry deleted successfully' };
  }
}
