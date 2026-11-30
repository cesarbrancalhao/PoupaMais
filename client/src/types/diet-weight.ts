export interface DietWeight {
  id: number;
  weight_kg: number;
  date: string;
  created_at: string;
  user_id: number;
}

export interface CreateDietWeightDto {
  weight_kg: number;
  date?: string;
}

export interface UpdateDietWeightDto {
  weight_kg?: number;
  date?: string;
}
