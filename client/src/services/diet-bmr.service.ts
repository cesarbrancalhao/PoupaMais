import { apiService } from './api';
import { DietBmrParams, CreateDietBmrDto, BmrCalculation } from '@/types';

export const dietBmrService = {
  async get(): Promise<DietBmrParams | null> {
    return apiService.get('/diet-bmr');
  },

  async getCalculation(): Promise<BmrCalculation | null> {
    return apiService.get('/diet-bmr/calculate');
  },

  async upsert(data: CreateDietBmrDto): Promise<DietBmrParams> {
    return apiService.put('/diet-bmr', data);
  },
};
