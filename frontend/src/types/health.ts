export type HealthSex = 'female' | 'male' | 'unspecified';

export type HealthActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type HealthMeal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type HealthGoalStatus = 'active' | 'achieved' | 'archived';

export type HealthProfile = {
  readonly birthDate: string;
  readonly sex: HealthSex;
  readonly heightCm: number;
  readonly activityLevel: HealthActivityLevel;
  readonly timezone: string;
};

export type WeightGoal = {
  readonly startWeightKg: number;
  readonly targetWeightKg: number;
  readonly targetDate: string;
  readonly status: HealthGoalStatus;
  readonly progressPercent: number | null;
};

export type NutritionTarget = {
  readonly effectiveFrom: string;
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
};

export type NutritionTotals = {
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
};

export type HealthProfileState = {
  readonly profile: HealthProfile | null;
  readonly goal: WeightGoal | null;
  readonly target: NutritionTarget | null;
  readonly latestWeightKg: number | null;
};

export type FoodLogEntry = {
  readonly id: string;
  readonly logDate: string;
  readonly meal: HealthMeal;
  readonly name: string;
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
  readonly notes: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type RecentFood = {
  readonly name: string;
  readonly meal: HealthMeal;
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
};

export type WeightEntry = {
  readonly id: string;
  readonly weightKg: number;
  readonly measuredAt: string;
  readonly note: string;
  readonly createdAt: string;
};

export type WeightSummary = {
  readonly latestWeightKg: number | null;
  readonly startWeightKg: number | null;
  readonly targetWeightKg: number | null;
  readonly progressPercent: number | null;
};

export type HealthDashboard = {
  readonly date: string;
  readonly profile: HealthProfile | null;
  readonly goal: WeightGoal | null;
  readonly target: NutritionTarget | null;
  readonly entries: readonly FoodLogEntry[];
  readonly totals: NutritionTotals;
  readonly remaining: NutritionTotals;
  readonly recentFoods: readonly RecentFood[];
  readonly weightSummary: WeightSummary;
};

export type WeeklyAverages = {
  readonly daysLogged: number;
  readonly averageCaloriesKcal: number;
  readonly averageProteinG: number;
};

export type HealthProgress = {
  readonly range: string;
  readonly weights: readonly WeightEntry[];
  readonly goal: WeightGoal | null;
  readonly latestWeightKg: number | null;
  readonly progressPercent: number | null;
  readonly weeklyChangeKg: number | null;
  readonly weeklyAverages: WeeklyAverages;
};

export type HealthProfileInput = {
  readonly birthDate: string;
  readonly sex: HealthSex;
  readonly heightCm: number;
  readonly activityLevel: HealthActivityLevel;
  readonly timezone: string;
  readonly weightKg: number;
  readonly targetWeightKg: number;
  readonly targetDate: string;
};

export type FoodLogInput = {
  readonly logDate?: string;
  readonly meal: HealthMeal;
  readonly name: string;
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
  readonly notes?: string;
};

export type WeightInput = {
  readonly weightKg: number;
  readonly measuredAt?: string;
  readonly note?: string;
};
