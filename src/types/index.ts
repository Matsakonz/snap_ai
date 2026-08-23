export type MealMood = 
  | 'อร่อยง่ายสบายท้อง'
  | 'ด่วนทันใจ (<20 นาที)'
  | 'ประหยัดงบสุดคุ้ม'
  | 'คลีนเพื่อสุขภาพ'
  | 'โปรตีนสูง/เน้นกล้าม'
  | 'มังสวิรัติ/สายผัก'
  | 'รสแซ่บจัดจ้าน'
  | 'เด็กทานง่าย';

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export type KitchenAppliance = 
  | 'เตาแก๊ส / กระทะ'
  | 'หม้อทอดไร้น้ำมัน (Air Fryer)'
  | 'หม้อหุงข้าว / หม้อต้ม'
  | 'ไมโครเวฟ'
  | 'เตาอบ';

export type GroceryStoreId = 
  | 'makro'
  | 'lotus'
  | 'big_c'
  | 'local_market'
  | 'tops'
  | 'cj_seven';

export type GroceryCategory = 
  | 'ผักสด & สมุนไพร'
  | 'เนื้อสัตว์ & ไข่ไก่'
  | 'อาหารทะเล'
  | 'ของสด & เต้าหู้'
  | 'ข้าวสาร & เส้น'
  | 'เครื่องปรุง & ซอส'
  | 'ของแห้ง & อาหารกระป๋อง'
  | 'อาหารแช่แข็ง';

export interface Ingredient {
  id: string;
  name: string;
  category: GroceryCategory;
  baseQuantity: number;
  unit: string;
  unitCostTHB: number;
  isPantryStaple?: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  imageEmoji: string;
  imageColor: string;
  suitableMeals: MealType[]; // ['breakfast', 'lunch', 'dinner']
  moods: MealMood[];
  requiredAppliances: KitchenAppliance[];
  primaryAppliance: KitchenAppliance;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: 'ง่ายมาก' | 'ปานกลาง' | 'พิถีพิถัน';
  servingsBaseline: number;
  caloriesPerServing: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  ingredients: Ingredient[];
  instructions: string[];
  applianceAdaptations?: Partial<Record<KitchenAppliance, string[]>>;
  chefTips?: string[];
  storeHighlight?: {
    store: GroceryStoreId;
    tip: string;
  };
}

export interface DayPlan {
  dayIndex: number;
  dayLabel: string;
  breakfast: Recipe; // มื้อเช้า
  lunch: Recipe;     // มื้อกลางวัน
  dinner: Recipe;    // มื้อเย็น
  snack?: string;
  notes?: string;
}

export interface MealPlan {
  id: string;
  createdAt: string;
  householdSize: number;
  daysCount: number;
  budgetTHB: number;
  selectedStore: GroceryStoreId;
  selectedMoods: MealMood[];
  selectedAppliances: KitchenAppliance[];
  activeMealTypes: MealType[]; // e.g. ['breakfast', 'lunch', 'dinner']
  days: DayPlan[];
  isAIGenerated?: boolean;
  aiProvider?: 'gemini' | 'openai' | 'local';
}

export interface StoreProfile {
  id: GroceryStoreId;
  name: string;
  tagline: string;
  icon: string;
  priceMultiplier: number;
  color?: string;
  tips: string;
}

export interface ConsolidatedGroceryItem {
  id: string;
  name: string;
  category: GroceryCategory;
  totalQuantity: number;
  unit: string;
  estimatedCostTHB: number;
  isChecked: boolean;
  isPantryStaple: boolean;
  usedInRecipes: string[];
}

export interface UserPreferences {
  householdSize: number;
  daysCount: number;
  budgetTHB: number;
  selectedStore: GroceryStoreId;
  selectedMoods: MealMood[];
  selectedAppliances: KitchenAppliance[];
  activeMealTypes: MealType[]; // ['breakfast', 'lunch', 'dinner']
  excludePantryStaplesFromCost: boolean;
  dailyCalorieGoal?: number;
}

export interface AISettings {
  provider: 'local' | 'gemini' | 'openai';
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
}

export interface ScannedFoodResult {
  id: string;
  timestamp: string;
  foodName: string;
  thaiName: string;
  emoji: string;
  confidence: number;
  portionSize: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams?: number;
  sodiumMg?: number;
  healthRating: 'healthy' | 'balanced' | 'indulgent';
  healthTip: string;
  detectedIngredients: string[];
  imageSrc?: string;
}
