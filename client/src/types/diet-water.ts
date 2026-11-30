export interface DietWaterIntake {
  id: number;
  amount_ml: number;
  date: string;
  created_at: string;
  user_id: number;
}

export interface CreateDietWaterDto {
  amount_ml: number;
  date?: string;
}

export interface UpdateDietWaterDto {
  amount_ml?: number;
  date?: string;
}

export interface DietWaterGoal {
  id: number;
  goal_ml: number;
  user_id: number;
}

export interface DailyWaterTotal {
  total_ml: number;
}
