export type Sex = 'masculino' | 'femenino';
export type ExperienceLevel = 'principiante' | 'intermedio' | 'avanzado';
export type EquipmentType = 'gimnasio' | 'mancuernas' | 'corporal';
export type FitnessGoal = 'hipertrofia' | 'perdida_grasa' | 'fuerza' | 'mantenimiento';

export type DietaryTag =
  | 'sin_tacc'
  | 'vegetariano'
  | 'vegano'
  | 'sin_lacteos'
  | 'sin_frutos_secos'
  | 'sin_pescado';

export interface UserProfile {
  name: string;
  age: number;
  sex: Sex;
  weightKg: number;
  heightCm: number;
  experience: ExperienceLevel;
  daysPerWeek: 2 | 3 | 4 | 5 | 6;
  equipment: EquipmentType;
  goal: FitnessGoal;
  dietaryRestrictions: DietaryTag[];
  allergiesNotes: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MovementPattern =
  | 'empuje_horizontal'
  | 'empuje_vertical'
  | 'traccion_horizontal'
  | 'traccion_vertical'
  | 'rodilla_dominante'
  | 'bisagra_cadera'
  | 'aislamiento_brazo'
  | 'core';

export type AnimationVisualType =
  | 'bench'
  | 'squat'
  | 'hinge'
  | 'pull'
  | 'press'
  | 'curl'
  | 'plank';

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscleGroup: string;
  movementPattern: MovementPattern;
  equipmentList: EquipmentType[];
  imageUrl: string;
  animationType: AnimationVisualType;
  cues: string[];
  commonMistakes: string[];
  alternatives: string[];
  baseLoadFactor: number; // Multiplier relative to bodyweight for initial suggestion
}

export interface SetLog {
  setNumber: number;
  targetReps: string;
  weightKg: number | '';
  actualReps: number | '';
  completed: boolean;
  completedAt?: string;
}

export interface RoutineExercise {
  instanceId: string;
  exerciseId: string;
  sets: number;
  reps: string;
  restSeconds: number;
  effortLabel: string; // e.g., "RIR 2" or "RPE 8"
  suggestedWeightKg: number;
  setLogs: SetLog[];
}

export interface TrainingDay {
  dayIndex: number;
  title: string;
  focusMuscles: string;
  estimatedMinutes: number;
  exercises: RoutineExercise[];
}

export interface MesocycleBlock {
  blockNumber: number;
  currentWeek: number; // 1 to 6 (or 0 if deload week active)
  isDeloadWeek: boolean;
  startDate: string;
  goal: FitnessGoal;
  daysPerWeek: number;
  equipment: EquipmentType;
  days: TrainingDay[];
  completedSessionKeys: string[]; // e.g., "w1-d0", "w1-d1", "deload-d0"
  generatedBy: 'local' | 'gemini' | 'openai';
}

export interface LoadHistoryEntry {
  id: string;
  date: string;
  blockNumber: number;
  week: number;
  dayTitle: string;
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number;
  bestReps: number;
  totalVolumeKg: number;
  estimated1RM: number;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  waterLiters: number;
  bmr: number;
  tdee: number;
}

export type CookingMethod =
  | 'crudo'
  | 'hervido'
  | 'plancha_sin_aceite'
  | 'plancha_con_aceite'
  | 'horno'
  | 'parrilla'
  | 'frito_empanado';

export type ShoppingCategory =
  | 'Verdulería'
  | 'Carnicería / Pollería'
  | 'Almacén'
  | 'Lácteos y Frescos';

export interface ArgentineFoodItem {
  id: string;
  name: string;
  category: ShoppingCategory;
  per100g: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  unitName?: string; // e.g., "huevo", "feta", "rebanada", "taza"
  unitGrams?: number;
  defaultCooking: CookingMethod;
  suitableCooking: CookingMethod[];
  tags?: DietaryTag[]; // Restrictions this food violates? Better: flags!
  glutenFree: boolean;
  vegetarian: boolean;
  vegan: boolean;
  dairyFree: boolean;
}

export type MealSlot = 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'colacion';

export interface LoggedFoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealSlot: MealSlot;
  foodId: string;
  foodName: string;
  amount: number;
  unitMode: 'gramos' | 'unidades';
  unitLabel: string;
  cookingMethod: CookingMethod;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  createdAt: string;
}

export interface RecipeIngredient {
  name: string;
  foodId?: string;
  quantity: number;
  unit: 'g' | 'ml' | 'unidad';
  category: ShoppingCategory;
}

export interface Recipe {
  id: string;
  name: string;
  mealSlot: Exclude<MealSlot, 'colacion'>;
  prepMinutes: number;
  ingredients: RecipeIngredient[]; // 5 to 7 max
  steps: string[];
  macros: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  glutenFree: boolean;
  vegetarian: boolean;
  vegan: boolean;
  dairyFree: boolean;
  nutFree: boolean;
  fishFree: boolean;
  description: string;
}

export interface DayMealPlan {
  dayName: string; // Lunes, Martes, etc.
  dayIndex: number;
  desayuno: string; // recipeId
  almuerzo: string;
  merienda: string;
  cena: string;
}

export interface WeeklyMealPlan {
  id: string;
  generatedAt: string;
  targetMacros: MacroTargets;
  days: DayMealPlan[];
  customRecipes: Record<string, Recipe>; // For AI-generated recipes
  generatedBy: 'local' | 'gemini' | 'openai';
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: ShoppingCategory;
  quantity: number;
  unit: 'g' | 'ml' | 'unidad';
  checked: boolean;
}

export interface BatchCookingStep {
  id: string;
  timeRange: string;
  title: string;
  instruction: string;
  parallelTip: string;
  storageTip: string;
  durationMinutes: number;
  done: boolean;
}

export interface HealthConnectDailyRecord {
  date: string;
  steps: number;
  activeCalories: number;
  totalCalories: number;
  heartRateAvg: number;
  heartRateResting: number;
  heartRateMax: number;
  distanceKm: number;
  sleepHours: number;
  workoutsLogged: number;
}

export interface HealthConnectState {
  connected: boolean;
  platformMode: 'native_android' | 'pwa_web';
  permissionsGranted: boolean;
  lastSyncAt: string | null;
  today: HealthConnectDailyRecord;
  history: HealthConnectDailyRecord[];
}

export interface AISettings {
  provider: 'offline' | 'gemini' | 'openai';
  geminiApiKey: string;
  openaiApiKey: string;
  geminiModel: string;
  openaiModel: string;
}

export interface AppState {
  profile: UserProfile | null;
  macros: MacroTargets | null;
  currentBlock: MesocycleBlock | null;
  pastBlocks: MesocycleBlock[];
  loadHistory: LoadHistoryEntry[];
  mealPlan: WeeklyMealPlan | null;
  foodLogs: LoggedFoodEntry[];
  shoppingChecked: Record<string, boolean>;
  batchStepsDone: Record<string, boolean>;
  healthConnect: HealthConnectState;
  aiSettings: AISettings;
}
