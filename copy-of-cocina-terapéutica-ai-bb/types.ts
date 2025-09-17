
export enum Screen {
  Welcome,
  Profile,
  Mood,
  Recommendations,
  Cooking,
  Dashboard,
}

export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  dietaryPreference: string;
  allergies: string;
  healthConditions: string;
  activityLevel: string;
  calorieGoal: number;
}

export interface RecipeStep {
  description: string;
  timer?: number; // duration in minutes
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbohydrates: number;
}

export interface Recipe {
  id: string;
  name: string;
  image: string; // base64 string
  prepTime: number; // in minutes
  difficulty: 'Fácil' | 'Medio' | 'Difícil';
  ingredients: string[];
  steps: RecipeStep[];
  nutrition: NutritionInfo;
  therapeuticMicrocopy: string;
}

export interface CookedHistoryItem {
  recipe: Recipe;
  cookedAt: string; // ISO date string
  moodBefore: string;
  moodAfter: number; // 1-5 rating
}

export type Mood = 'Triste' | 'Alegre' | 'Estresado' | 'Cansado' | 'Motivado';
