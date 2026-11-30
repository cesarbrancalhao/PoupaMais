import { apiService } from './api';
import { DietMacroSplit, CreateDietMacroDto, UpdateDietMacroDto } from '@/types';

export const dietMacroService = {
  async getAll(): Promise<DietMacroSplit[]> {
    return apiService.get('/diet-macro');
  },

  async getById(id: number): Promise<DietMacroSplit> {
    return apiService.get(`/diet-macro/${id}`);
  },

  async create(data: CreateDietMacroDto): Promise<DietMacroSplit> {
    return apiService.post('/diet-macro', data);
  },

  async seedDefaults(): Promise<void> {
    return apiService.post('/diet-macro/seed');
  },

  async update(id: number, data: UpdateDietMacroDto): Promise<DietMacroSplit> {
    return apiService.put(`/diet-macro/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete(`/diet-macro/${id}`);
  },
};
