import type {
  FoodLogEntry,
  FoodLogInput,
  HealthActivityLevel,
  HealthDashboard,
  HealthMeal,
  HealthProfile,
  HealthProfileInput,
  HealthProfileState,
  HealthProgress,
  HealthSex,
  NutritionTarget,
  NutritionTotals,
  RecentFood,
  WeeklyAverages,
  WeightEntry,
  WeightGoal,
  WeightInput,
  WeightSummary,
} from '@/types';
import { apiClient } from './client';

type BackendProfile = {
  readonly birth_date?: string | null;
  readonly sex?: string | null;
  readonly height_cm?: number | string | null;
  readonly activity_level?: string | null;
  readonly timezone?: string | null;
};

type BackendGoal = {
  readonly start_weight_kg?: number | string | null;
  readonly target_weight_kg?: number | string | null;
  readonly target_date?: string | null;
  readonly status?: string | null;
  readonly progress_percent?: number | string | null;
};

type BackendTarget = {
  readonly effective_from?: string | null;
  readonly calories_kcal?: number | string | null;
  readonly protein_g?: number | string | null;
  readonly carbs_g?: number | string | null;
  readonly fat_g?: number | string | null;
};

type BackendFoodLogEntry = {
  readonly id?: string | null;
  readonly log_date?: string | null;
  readonly meal?: string | null;
  readonly name?: string | null;
  readonly calories_kcal?: number | string | null;
  readonly protein_g?: number | string | null;
  readonly carbs_g?: number | string | null;
  readonly fat_g?: number | string | null;
  readonly notes?: string | null;
  readonly created_at?: string | null;
  readonly updated_at?: string | null;
};

type BackendWeightEntry = {
  readonly id?: string | null;
  readonly weight_kg?: number | string | null;
  readonly measured_at?: string | null;
  readonly note?: string | null;
  readonly created_at?: string | null;
};

type BackendTotals = {
  readonly calories_kcal?: number | string | null;
  readonly protein_g?: number | string | null;
  readonly carbs_g?: number | string | null;
  readonly fat_g?: number | string | null;
};

type BackendRecentFood = {
  readonly name?: string | null;
  readonly meal?: string | null;
  readonly calories_kcal?: number | string | null;
  readonly protein_g?: number | string | null;
  readonly carbs_g?: number | string | null;
  readonly fat_g?: number | string | null;
};

type BackendWeightSummary = {
  readonly latest_weight_kg?: number | string | null;
  readonly start_weight_kg?: number | string | null;
  readonly target_weight_kg?: number | string | null;
  readonly progress_percent?: number | string | null;
};

type BackendProfileState = {
  readonly profile?: BackendProfile | null;
  readonly goal?: BackendGoal | null;
  readonly target?: BackendTarget | null;
  readonly latest_weight_kg?: number | string | null;
};

type BackendDashboard = {
  readonly date?: string | null;
  readonly profile?: BackendProfile | null;
  readonly goal?: BackendGoal | null;
  readonly target?: BackendTarget | null;
  readonly entries?: readonly BackendFoodLogEntry[] | null;
  readonly totals?: BackendTotals | null;
  readonly remaining?: BackendTotals | null;
  readonly recent_foods?: readonly BackendRecentFood[] | null;
  readonly weight_summary?: BackendWeightSummary | null;
};

type BackendWeeklyAverages = {
  readonly days_logged?: number | string | null;
  readonly average_calories_kcal?: number | string | null;
  readonly average_protein_g?: number | string | null;
};

type BackendProgress = {
  readonly range?: string | null;
  readonly weights?: readonly BackendWeightEntry[] | null;
  readonly goal?: BackendGoal | null;
  readonly latest_weight_kg?: number | string | null;
  readonly progress_percent?: number | string | null;
  readonly weekly_change_kg?: number | string | null;
  readonly weekly_averages?: BackendWeeklyAverages | null;
};

type BackendWeightList = {
  readonly items?: readonly BackendWeightEntry[] | null;
};

const toNumber = (value: unknown, fallback = 0): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toNullableNumber = (value: unknown): number | null =>
  value === null || value === undefined || value === '' ? null : toNumber(value);

const HEALTH_SEXES: readonly HealthSex[] = ['female', 'male', 'unspecified'];
const ACTIVITY_LEVELS: readonly HealthActivityLevel[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
];
const MEALS: readonly HealthMeal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const mapProfile = (raw: BackendProfile): HealthProfile => ({
  birthDate: raw.birth_date ?? '',
  sex: HEALTH_SEXES.includes(raw.sex as HealthSex) ? (raw.sex as HealthSex) : 'unspecified',
  heightCm: toNumber(raw.height_cm),
  activityLevel: ACTIVITY_LEVELS.includes(raw.activity_level as HealthActivityLevel)
    ? (raw.activity_level as HealthActivityLevel)
    : 'moderate',
  timezone: raw.timezone ?? 'UTC',
});

const mapGoal = (raw: BackendGoal): WeightGoal => ({
  startWeightKg: toNumber(raw.start_weight_kg),
  targetWeightKg: toNumber(raw.target_weight_kg),
  targetDate: raw.target_date ?? '',
  status: raw.status === 'achieved' || raw.status === 'archived' ? raw.status : 'active',
  progressPercent: toNullableNumber(raw.progress_percent),
});

const mapTarget = (raw: BackendTarget): NutritionTarget => ({
  effectiveFrom: raw.effective_from ?? '',
  caloriesKcal: toNumber(raw.calories_kcal),
  proteinG: toNumber(raw.protein_g),
  carbsG: toNumber(raw.carbs_g),
  fatG: toNumber(raw.fat_g),
});

const mapTotals = (raw: BackendTotals | null | undefined): NutritionTotals => ({
  caloriesKcal: toNumber(raw?.calories_kcal),
  proteinG: toNumber(raw?.protein_g),
  carbsG: toNumber(raw?.carbs_g),
  fatG: toNumber(raw?.fat_g),
});

const mapFoodEntry = (raw: BackendFoodLogEntry): FoodLogEntry => ({
  id: raw.id ?? '',
  logDate: raw.log_date ?? '',
  meal: MEALS.includes(raw.meal as HealthMeal) ? (raw.meal as HealthMeal) : 'snack',
  name: raw.name ?? '',
  caloriesKcal: toNumber(raw.calories_kcal),
  proteinG: toNumber(raw.protein_g),
  carbsG: toNumber(raw.carbs_g),
  fatG: toNumber(raw.fat_g),
  notes: raw.notes ?? '',
  createdAt: raw.created_at ?? '',
  updatedAt: raw.updated_at ?? '',
});

const mapRecentFood = (raw: BackendRecentFood): RecentFood => ({
  name: raw.name ?? '',
  meal: MEALS.includes(raw.meal as HealthMeal) ? (raw.meal as HealthMeal) : 'snack',
  caloriesKcal: toNumber(raw.calories_kcal),
  proteinG: toNumber(raw.protein_g),
  carbsG: toNumber(raw.carbs_g),
  fatG: toNumber(raw.fat_g),
});

const mapWeightEntry = (raw: BackendWeightEntry): WeightEntry => ({
  id: raw.id ?? '',
  weightKg: toNumber(raw.weight_kg),
  measuredAt: raw.measured_at ?? '',
  note: raw.note ?? '',
  createdAt: raw.created_at ?? '',
});

const mapWeeklyAverages = (raw: BackendWeeklyAverages | null | undefined): WeeklyAverages => ({
  daysLogged: toNumber(raw?.days_logged),
  averageCaloriesKcal: toNumber(raw?.average_calories_kcal),
  averageProteinG: toNumber(raw?.average_protein_g),
});

const mapWeightSummary = (raw: BackendWeightSummary | null | undefined): WeightSummary => ({
  latestWeightKg: toNullableNumber(raw?.latest_weight_kg),
  startWeightKg: toNullableNumber(raw?.start_weight_kg),
  targetWeightKg: toNullableNumber(raw?.target_weight_kg),
  progressPercent: toNullableNumber(raw?.progress_percent),
});

const mapProfileState = (raw: BackendProfileState): HealthProfileState => ({
  profile: raw.profile ? mapProfile(raw.profile) : null,
  goal: raw.goal ? mapGoal(raw.goal) : null,
  target: raw.target ? mapTarget(raw.target) : null,
  latestWeightKg: toNullableNumber(raw.latest_weight_kg),
});

const mapDashboard = (raw: BackendDashboard): HealthDashboard => ({
  date: raw.date ?? '',
  profile: raw.profile ? mapProfile(raw.profile) : null,
  goal: raw.goal ? mapGoal(raw.goal) : null,
  target: raw.target ? mapTarget(raw.target) : null,
  entries: (raw.entries ?? []).map(mapFoodEntry),
  totals: mapTotals(raw.totals),
  remaining: mapTotals(raw.remaining),
  recentFoods: (raw.recent_foods ?? []).map(mapRecentFood),
  weightSummary: mapWeightSummary(raw.weight_summary),
});

const mapProgress = (raw: BackendProgress): HealthProgress => ({
  range: raw.range ?? '30d',
  weights: (raw.weights ?? []).map(mapWeightEntry),
  goal: raw.goal ? mapGoal(raw.goal) : null,
  latestWeightKg: toNullableNumber(raw.latest_weight_kg),
  progressPercent: toNullableNumber(raw.progress_percent),
  weeklyChangeKg: toNullableNumber(raw.weekly_change_kg),
  weeklyAverages: mapWeeklyAverages(raw.weekly_averages),
});

const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

const foodPayload = (input: FoodLogInput) => ({
  ...(input.logDate ? { log_date: input.logDate } : {}),
  meal: input.meal,
  name: input.name,
  calories_kcal: input.caloriesKcal,
  protein_g: input.proteinG,
  carbs_g: input.carbsG,
  fat_g: input.fatG,
  notes: input.notes ?? '',
});

export const healthcareApi = {
  getProfile(): Promise<HealthProfileState> {
    return requestBare(apiClient.get<BackendProfileState>('/api/healthcare/profile')).then(
      mapProfileState,
    );
  },

  saveProfile(input: HealthProfileInput): Promise<HealthProfileState> {
    return requestBare(
      apiClient.put<BackendProfileState>('/api/healthcare/profile', {
        birth_date: input.birthDate,
        sex: input.sex,
        height_cm: input.heightCm,
        activity_level: input.activityLevel,
        timezone: input.timezone,
        weight_kg: input.weightKg,
        target_weight_kg: input.targetWeightKg,
        target_date: input.targetDate,
      }),
    ).then(mapProfileState);
  },

  recalculateTargets(): Promise<NutritionTarget> {
    return requestBare(apiClient.post<BackendTarget>('/api/healthcare/targets/recalculate')).then(
      mapTarget,
    );
  },

  getDashboard(date: string): Promise<HealthDashboard> {
    return requestBare(
      apiClient.get<BackendDashboard>('/api/healthcare/dashboard', { params: { date } }),
    ).then(mapDashboard);
  },

  addFoodEntry(input: FoodLogInput): Promise<FoodLogEntry> {
    return requestBare(
      apiClient.post<BackendFoodLogEntry>('/api/healthcare/diary', foodPayload(input)),
    ).then(mapFoodEntry);
  },

  updateFoodEntry(id: string, input: Partial<FoodLogInput>): Promise<FoodLogEntry> {
    const payload: Record<string, unknown> = {};
    if (input.logDate !== undefined) payload.log_date = input.logDate;
    if (input.meal !== undefined) payload.meal = input.meal;
    if (input.name !== undefined) payload.name = input.name;
    if (input.caloriesKcal !== undefined) payload.calories_kcal = input.caloriesKcal;
    if (input.proteinG !== undefined) payload.protein_g = input.proteinG;
    if (input.carbsG !== undefined) payload.carbs_g = input.carbsG;
    if (input.fatG !== undefined) payload.fat_g = input.fatG;
    if (input.notes !== undefined) payload.notes = input.notes;

    return requestBare(
      apiClient.patch<BackendFoodLogEntry>(`/api/healthcare/diary/${id}`, payload),
    ).then(mapFoodEntry);
  },

  deleteFoodEntry(id: string): Promise<void> {
    return apiClient.delete(`/api/healthcare/diary/${id}`).then(() => undefined);
  },

  getWeights(): Promise<readonly WeightEntry[]> {
    return requestBare(apiClient.get<BackendWeightList>('/api/healthcare/weights')).then((data) =>
      (data.items ?? []).map(mapWeightEntry),
    );
  },

  addWeight(input: WeightInput): Promise<WeightEntry> {
    return requestBare(
      apiClient.post<BackendWeightEntry>('/api/healthcare/weights', {
        weight_kg: input.weightKg,
        ...(input.measuredAt ? { measured_at: input.measuredAt } : {}),
        note: input.note ?? '',
      }),
    ).then(mapWeightEntry);
  },

  deleteWeight(id: string): Promise<void> {
    return apiClient.delete(`/api/healthcare/weights/${id}`).then(() => undefined);
  },

  getProgress(range: string): Promise<HealthProgress> {
    return requestBare(
      apiClient.get<BackendProgress>('/api/healthcare/progress', { params: { range } }),
    ).then(mapProgress);
  },

  deleteHealthData(): Promise<void> {
    return apiClient.delete('/api/healthcare/me').then(() => undefined);
  },
};
