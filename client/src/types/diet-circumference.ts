export interface DietCircumference {
  id: number;
  neck_cm: number;
  waist_cm: number;
  hip_cm: number | null;
  height_cm: number;
  date: string;
  created_at: string;
  user_id: number;
}

export interface CreateDietCircumferenceDto {
  neck_cm: number;
  waist_cm: number;
  hip_cm?: number;
  height_cm: number;
  date?: string;
}

export interface UpdateDietCircumferenceDto {
  neck_cm?: number;
  waist_cm?: number;
  hip_cm?: number;
  height_cm?: number;
  date?: string;
}

export interface LbmResult {
  body_fat_pct: number;
  formula: string;
  neck_cm: number;
  waist_cm: number;
  hip_cm: number | null;
  height_cm: number;
}
