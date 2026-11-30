export interface DietMacroSplit {
  id: number;
  day_type: 'training' | 'training_cardio' | 'cardio' | 'off';
  protein_pct: number;
  carbs_pct: number;
  fat_pct: number;
  created_at: string;
  user_id: number;
}

export interface CreateDietMacroDto {
  day_type: string;
  protein_pct: number;
  carbs_pct: number;
  fat_pct: number;
}

export interface UpdateDietMacroDto {
  day_type?: string;
  protein_pct?: number;
  carbs_pct?: number;
  fat_pct?: number;
}

export interface MacroCalculation {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  protein_cal: number;
  carbs_cal: number;
  fat_cal: number;
}
