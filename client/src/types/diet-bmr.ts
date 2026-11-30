export interface DietBmrParams {
  id: number;
  age: number;
  height_cm: number;
  weight_kg: number;
  gender: 'male' | 'female';
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  updated_at: string;
  created_at: string;
  user_id: number;
}

export interface CreateDietBmrDto {
  age: number;
  height_cm: number;
  weight_kg: number;
  gender: string;
  activity_level: string;
}

export interface BmrCalculation {
  bmr: number;
  tdee: number;
  age: number;
  height_cm: number;
  weight_kg: number;
  gender: string;
  activity_level: string;
}
