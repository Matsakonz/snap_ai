import {
  Recipe,
  MealPlan,
  UserPreferences,
  ConsolidatedGroceryItem,
  DayPlan,
  GroceryStoreId,
  GroceryCategory,
  MealType
} from '../types';
import { RECIPES_DATABASE } from '../data/recipes';
import { GET_STORE_BY_ID } from '../data/stores';

const THAI_DAY_NAMES = [
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
  'วันอาทิตย์'
];

export function formatQuantity(num: number, unit?: string): string {
  if (num <= 0) return '0';
  if (unit === 'กรัม' || unit === 'มล.') {
    return Math.round(num).toString();
  }
  const rounded = Math.round(num * 10) / 10;
  if (rounded % 1 === 0) return rounded.toString();
  return rounded.toFixed(1).replace(/\.0$/, '');
}

export function scaleRecipeForHousehold(recipe: Recipe, householdSize: number) {
  const scale = householdSize / (recipe.servingsBaseline || 2);
  const scaledIngredients = recipe.ingredients.map(ing => {
    const scaledQty = ing.baseQuantity * scale;
    const scaledCost = ing.unitCostTHB * scale;
    return {
      ...ing,
      scaledQuantity: scaledQty,
      formattedQuantity: formatQuantity(scaledQty, ing.unit),
      scaledCostTHB: Math.round(scaledCost)
    };
  });

  return {
    ...recipe,
    scaledIngredients,
    targetServings: householdSize,
    totalRecipeCostTHB: scaledIngredients.reduce((sum, i) => sum + i.scaledCostTHB, 0)
  };
}

export function generateLocalMealPlan(preferences: UserPreferences, customRecipes?: Recipe[]): MealPlan {
  const pool = (customRecipes && customRecipes.length > 0) ? customRecipes : RECIPES_DATABASE;
  const daysCount = Math.max(1, Math.min(14, preferences.daysCount || 7));
  const activeMealTypes: MealType[] = preferences.activeMealTypes || ['breakfast', 'lunch', 'dinner'];

  // Categorize pool into breakfast, lunch, dinner
  const breakfastPool = pool.filter(r => r.suitableMeals.includes('breakfast'));
  const lunchPool = pool.filter(r => r.suitableMeals.includes('lunch'));
  const dinnerPool = pool.filter(r => r.suitableMeals.includes('dinner'));

  const getBf = (idx: number) => breakfastPool[idx % breakfastPool.length] || pool[0];
  const getLu = (idx: number) => lunchPool[idx % lunchPool.length] || pool[1 % pool.length];
  const getDn = (idx: number) => dinnerPool[idx % dinnerPool.length] || pool[2 % pool.length];

  // Construct Day Plans with Breakfast, Lunch, Dinner
  const days: DayPlan[] = Array.from({ length: daysCount }).map((_, idx) => {
    const dayLabel = daysCount <= 7 
      ? THAI_DAY_NAMES[idx % THAI_DAY_NAMES.length] 
      : `วันที่ ${idx + 1} (${THAI_DAY_NAMES[idx % THAI_DAY_NAMES.length]})`;
      
    return {
      dayIndex: idx,
      dayLabel,
      breakfast: getBf(idx),
      lunch: getLu(idx),
      dinner: getDn(idx)
    };
  });

  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    householdSize: preferences.householdSize,
    daysCount,
    budgetTHB: preferences.budgetTHB,
    selectedStore: preferences.selectedStore,
    selectedMoods: preferences.selectedMoods,
    selectedAppliances: preferences.selectedAppliances,
    activeMealTypes,
    days,
    isAIGenerated: false,
    aiProvider: 'local'
  };
}

export function consolidateGroceries(
  mealPlan: MealPlan,
  storeId: GroceryStoreId,
  excludePantryStaples = false
): {
  items: ConsolidatedGroceryItem[];
  categorized: Record<GroceryCategory, ConsolidatedGroceryItem[]>;
  totalEstimatedCostTHB: number;
  pantrySavingsTHB: number;
  budgetStatus: 'under' | 'optimal' | 'over';
  budgetDifferenceTHB: number;
} {
  const store = GET_STORE_BY_ID(storeId);
  const scaleMultiplier = mealPlan.householdSize / 2;
  const ingredientMap = new Map<string, ConsolidatedGroceryItem>();

  mealPlan.days.forEach(day => {
    // Process Breakfast, Lunch, Dinner
    const recipesToProcess = [day.breakfast, day.lunch, day.dinner].filter(Boolean);

    recipesToProcess.forEach(recipe => {
      recipe.ingredients.forEach(ing => {
        const key = ing.name.toLowerCase().trim();
        const scaledQty = ing.baseQuantity * scaleMultiplier;
        const scaledBaseCost = ing.unitCostTHB * scaleMultiplier * store.priceMultiplier;

        if (ingredientMap.has(key)) {
          const existing = ingredientMap.get(key)!;
          existing.totalQuantity += scaledQty;
          existing.estimatedCostTHB += scaledBaseCost;
          if (!existing.usedInRecipes.includes(recipe.name)) {
            existing.usedInRecipes.push(recipe.name);
          }
        } else {
          ingredientMap.set(key, {
            id: `item-${key.replace(/[^a-zA-Z0-9\u0E00-\u0E7F]/g, '_')}`,
            name: ing.name,
            category: ing.category,
            totalQuantity: scaledQty,
            unit: ing.unit,
            estimatedCostTHB: scaledBaseCost,
            isChecked: false,
            isPantryStaple: !!ing.isPantryStaple,
            usedInRecipes: [recipe.name]
          });
        }
      });
    });
  });

  const allItems = Array.from(ingredientMap.values());

  const categorized: Record<GroceryCategory, ConsolidatedGroceryItem[]> = {
    'ผักสด & สมุนไพร': [],
    'เนื้อสัตว์ & ไข่ไก่': [],
    'อาหารทะเล': [],
    'ของสด & เต้าหู้': [],
    'ข้าวสาร & เส้น': [],
    'เครื่องปรุง & ซอส': [],
    'ของแห้ง & อาหารกระป๋อง': [],
    'อาหารแช่แข็ง': []
  };

  let totalCost = 0;
  let pantryCost = 0;

  allItems.forEach(item => {
    item.estimatedCostTHB = Math.round(item.estimatedCostTHB);

    if (item.isPantryStaple) {
      pantryCost += item.estimatedCostTHB;
    }

    if (!excludePantryStaples || !item.isPantryStaple) {
      totalCost += item.estimatedCostTHB;
    }

    if (categorized[item.category]) {
      categorized[item.category].push(item);
    } else {
      categorized['ของแห้ง & อาหารกระป๋อง'].push(item);
    }
  });

  const budgetDifference = mealPlan.budgetTHB - totalCost;
  let budgetStatus: 'under' | 'optimal' | 'over' = 'optimal';
  if (budgetDifference > 200) budgetStatus = 'under';
  else if (budgetDifference < -50) budgetStatus = 'over';

  return {
    items: allItems,
    categorized,
    totalEstimatedCostTHB: totalCost,
    pantrySavingsTHB: pantryCost,
    budgetStatus,
    budgetDifferenceTHB: budgetDifference
  };
}
