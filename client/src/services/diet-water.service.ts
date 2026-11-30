import { apiService } from './api';
import { DietWaterIntake, CreateDietWaterDto, UpdateDietWaterDto, DietWaterGoal, DailyWaterTotal } from '@/types';

export const dietWaterService = {
  async getAll(page = 1, limit = 100) {
    return apiService.get(`/diet-water?page=${page}&limit=${limit}`);
  },

  async getById(id: number): Promise<DietWaterIntake> {
    return apiService.get(`/diet-water/${id}`);
  },

  async getDailyTotal(date: string): Promise<DailyWaterTotal> {
    return apiService.get(`/diet-water/daily?date=${date}`);
  },

  async getGoal(): Promise<DietWaterGoal | null> {
    return apiService.get('/diet-water/goal');
  },

  async upsertGoal(data: { goal_ml: number }): Promise<DietWaterGoal> {
    return apiService.put('/diet-water/goal', data);
  },

  async create(data: CreateDietWaterDto): Promise<DietWaterIntake> {
    return apiService.post('/diet-water', data);
  },

  async update(id: number, data: UpdateDietWaterDto): Promise<DietWaterIntake> {
    return apiService.put(`/diet-water/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete(`/diet-water/${id}`);
  },
};
