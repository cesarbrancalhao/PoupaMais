import { apiService } from './api';
import { DietWeight, CreateDietWeightDto, UpdateDietWeightDto } from '@/types';

export const dietWeightService = {
  async getAll(page = 1, limit = 100) {
    return apiService.get(`/diet-weight?page=${page}&limit=${limit}`);
  },

  async getById(id: number): Promise<DietWeight> {
    return apiService.get(`/diet-weight/${id}`);
  },

  async create(data: CreateDietWeightDto): Promise<DietWeight> {
    return apiService.post('/diet-weight', data);
  },

  async update(id: number, data: UpdateDietWeightDto): Promise<DietWeight> {
    return apiService.put(`/diet-weight/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete(`/diet-weight/${id}`);
  },
};
