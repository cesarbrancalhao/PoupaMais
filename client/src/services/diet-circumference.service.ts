import { apiService } from './api';
import { DietCircumference, CreateDietCircumferenceDto, UpdateDietCircumferenceDto, LbmResult } from '@/types';

export const dietCircumferenceService = {
  async getAll(page = 1, limit = 100) {
    return apiService.get(`/diet-circumference?page=${page}&limit=${limit}`);
  },

  async getById(id: number): Promise<DietCircumference> {
    return apiService.get(`/diet-circumference/${id}`);
  },

  async getLbm(id: number): Promise<LbmResult> {
    return apiService.get(`/diet-circumference/lbm/${id}`);
  },

  async create(data: CreateDietCircumferenceDto): Promise<DietCircumference> {
    return apiService.post('/diet-circumference', data);
  },

  async update(id: number, data: UpdateDietCircumferenceDto): Promise<DietCircumference> {
    return apiService.put(`/diet-circumference/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete(`/diet-circumference/${id}`);
  },
};
