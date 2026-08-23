import { AISettings, MealPlan, UserPreferences, Recipe, DayPlan, GroceryCategory, MealType } from '../types';
import { generateLocalMealPlan } from './recipeEngine';
import { RECIPES_DATABASE } from '../data/recipes';

interface AIRecipePayload {
  name: string;
  subtitle: string;
  description: string;
  imageEmoji: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: 'ง่ายมาก' | 'ปานกลาง' | 'พิถีพิถัน';
  caloriesPerServing: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  primaryAppliance: string;
  ingredients: {
    name: string;
    category: GroceryCategory;
    baseQuantity: number;
    unit: string;
    unitCostTHB: number;
    isPantryStaple?: boolean;
  }[];
  instructions: string[];
  chefTips?: string[];
}

interface AIPlanResponse {
  days: {
    dayLabel?: string;
    breakfast: AIRecipePayload;
    lunch: AIRecipePayload;
    dinner: AIRecipePayload;
  }[];
}

function mapPayloadToRecipe(p: AIRecipePayload, mealType: 'breakfast' | 'lunch' | 'dinner', index: number): Recipe {
  return {
    id: `ai-rec-${Date.now()}-${index}-${mealType}-${Math.random().toString(36).substr(2, 4)}`,
    name: p.name || 'เมนูอาหาร',
    subtitle: p.subtitle || '',
    description: p.description || '',
    imageEmoji: p.imageEmoji || (mealType === 'breakfast' ? '🥣' : mealType === 'lunch' ? '🍛' : '🍲'),
    imageColor: 'from-stone-700 to-slate-800',
    suitableMeals: [mealType],
    moods: ['อร่อยง่ายสบายท้อง'],
    requiredAppliances: [p.primaryAppliance as any || 'เตาแก๊ส / กระทะ'],
    primaryAppliance: (p.primaryAppliance as any) || 'เตาแก๊ส / กระทะ',
    prepTimeMinutes: p.prepTimeMinutes || 5,
    cookTimeMinutes: p.cookTimeMinutes || 10,
    difficulty: p.difficulty || 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: p.caloriesPerServing || 400,
    proteinGrams: p.proteinGrams || 25,
    carbsGrams: p.carbsGrams || 40,
    fatGrams: p.fatGrams || 15,
    ingredients: (p.ingredients || []).map((ing, ingIdx) => ({
      id: `ai-ing-${index}-${mealType}-${ingIdx}`,
      name: ing.name,
      category: ing.category || 'ผักสด & สมุนไพร',
      baseQuantity: Number(ing.baseQuantity) || 1,
      unit: ing.unit || 'หน่วย',
      unitCostTHB: Number(ing.unitCostTHB) || 15,
      isPantryStaple: !!ing.isPantryStaple
    })),
    instructions: p.instructions || ['ปรุงตามขั้นตอน'],
    chefTips: p.chefTips
  };
}

export async function generateSingleAIMeal(
  mealType: MealType,
  dayLabel: string,
  preferences: UserPreferences,
  settings: AISettings
): Promise<Recipe> {
  const apiKey = settings.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '';
  const model = settings.geminiModel || import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const mealThaiName = mealType === 'breakfast' ? 'มื้อเช้า' : mealType === 'lunch' ? 'มื้อกลางวัน' : 'มื้อเย็น';

  if (!apiKey) {
    // Fallback: pick a different recipe from local pool
    const candidates = RECIPES_DATABASE.filter(r => r.suitableMeals.includes(mealType));
    const randomChoice = candidates[Math.floor(Math.random() * candidates.length)] || RECIPES_DATABASE[0];
    await new Promise(r => setTimeout(r, 600));
    return randomChoice;
  }

  const prompt = `คุณคือเชฟอาหารไทยมืออาชีพ
จงคิดค้นสูตรอาหารไทยใหม่สำหรับ "${mealThaiName}" (${dayLabel}) สำหรับคนทาน ${preferences.householdSize} คน:
- ความชอบ: ${preferences.selectedMoods?.join(', ') || 'อร่อยง่ายสบายท้อง'}
- อุปกรณ์ครัว: ${preferences.selectedAppliances?.join(', ')}
- ตลาด: ${preferences.selectedStore}

ตอบกลับเป็น JSON ตามโครงสร้างนี้เท่านั้น:
{
  "name": "ชื่อเมนูไทยแท้",
  "subtitle": "คำโปรยน่าทาน",
  "description": "คำอธิบายรสชาติและจุดเด่น 1 ประโยค",
  "imageEmoji": "🍲",
  "prepTimeMinutes": 10,
  "cookTimeMinutes": 15,
  "difficulty": "ง่ายมาก",
  "caloriesPerServing": 420,
  "proteinGrams": 30,
  "carbsGrams": 40,
  "fatGrams": 14,
  "primaryAppliance": "เตาแก๊ส / กระทะ",
  "ingredients": [
    {
      "name": "ชื่อวัตถุดิบ",
      "category": "ผักสด & สมุนไพร",
      "baseQuantity": 150,
      "unit": "กรัม",
      "unitCostTHB": 20,
      "isPantryStaple": false
    }
  ],
  "instructions": ["ขั้นตอน 1", "ขั้นตอน 2", "ขั้นตอน 3"],
  "chefTips": ["เคล็ดลับก้นครัว"]
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    if (!response.ok) throw new Error(`Gemini Error: ${response.statusText}`);
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const payload: AIRecipePayload = JSON.parse(cleaned);

    return mapPayloadToRecipe(payload, mealType, 0);
  } catch (err) {
    console.warn('Single AI meal generation fallback:', err);
    const candidates = RECIPES_DATABASE.filter(r => r.suitableMeals.includes(mealType));
    return candidates[Math.floor(Math.random() * candidates.length)] || RECIPES_DATABASE[0];
  }
}

export async function generateAIMealPlan(
  preferences: UserPreferences,
  settings: AISettings
): Promise<MealPlan> {
  const daysCount = preferences.daysCount || 7;
  const apiKey = settings.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '';
  const model = settings.geminiModel || import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite';
  
  if (!apiKey) {
    return generateLocalMealPlan(preferences);
  }

  const systemPrompt = `คุณคือเชฟอาหารไทยและนักโภชนาการมืออาชีพ
จงสร้างแผนสำรับอาหารไทยจำนวน ${daysCount} วัน โดยในแต่ละวันประกอบด้วย 3 มื้อ (มื้อเช้า, มื้อกลางวัน, มื้อเย็น):
- จำนวนคนในบ้าน: ${preferences.householdSize} คน
- จำนวนวัน: ${daysCount} วัน
- งบประมาณรวม: ${preferences.budgetTHB} บาท (THB)
- ตลาด/ห้างที่เลือก: ${preferences.selectedStore}
- ธีมรสชาติ/ความชอบ: ${preferences.selectedMoods?.join(', ') || 'อร่อยง่ายสบายท้อง'}
- อุปกรณ์ครัวที่มี: ${preferences.selectedAppliances?.join(', ')}

กฎสำคัญ:
1. แต่ละวันต้องมี 3 มื้อ: "breakfast" (มื้อเช้า ทำง่าย ทานสบาย), "lunch" (มื้อกลางวัน จานเดียวหรือตามสั่ง), "dinner" (มื้อเย็น กับข้าวครอบครัว)
2. วัตถุดิบคำนวณฐาน 2 ที่ หน่วย กรัม, ฟอง, ช้อนโต๊ะ, กำ
3. หมวดหมู่วัตถุดิบ: "ผักสด & สมุนไพร", "เนื้อสัตว์ & ไข่ไก่", "อาหารทะเล", "ของสด & เต้าหู้", "ข้าวสาร & เส้น", "เครื่องปรุง & ซอส", "ของแห้ง & อาหารกระป๋อง", "อาหารแช่แข็ง"
4. ตอบกลับเป็น JSON:
{
  "days": [
    {
      "dayLabel": "วันที่ 1 (วันจันทร์)",
      "breakfast": {
        "name": "โจ๊กหมูสับไข่ลวก",
        "subtitle": "คำโปรย",
        "description": "คำอธิบาย",
        "imageEmoji": "🥣",
        "prepTimeMinutes": 5,
        "cookTimeMinutes": 10,
        "difficulty": "ง่ายมาก",
        "caloriesPerServing": 320,
        "proteinGrams": 22,
        "carbsGrams": 38,
        "fatGrams": 9,
        "primaryAppliance": "หม้อหุงข้าว / หม้อต้ม",
        "ingredients": [
          { "name": "ข้าวสวย", "category": "ข้าวสาร & เส้น", "baseQuantity": 150, "unit": "กรัม", "unitCostTHB": 10 }
        ],
        "instructions": ["ขั้นตอน"],
        "chefTips": ["ทริก"]
      },
      "lunch": {
        "name": "ข้าวกะเพราไก่สับไข่ดาว",
        "subtitle": "คำโปรย",
        "description": "คำอธิบาย",
        "imageEmoji": "🍛",
        "prepTimeMinutes": 5,
        "cookTimeMinutes": 10,
        "difficulty": "ง่ายมาก",
        "caloriesPerServing": 540,
        "proteinGrams": 38,
        "carbsGrams": 52,
        "fatGrams": 18,
        "primaryAppliance": "เตาแก๊ส / กระทะ",
        "ingredients": [
          { "name": "อกไก่สับ", "category": "เนื้อสัตว์ & ไข่ไก่", "baseQuantity": 250, "unit": "กรัม", "unitCostTHB": 40 }
        ],
        "instructions": ["ขั้นตอน"]
      },
      "dinner": {
        "name": "ต้มยำกุ้งน้ำข้น",
        "subtitle": "คำโปรย",
        "description": "คำอธิบาย",
        "imageEmoji": "🍲",
        "prepTimeMinutes": 10,
        "cookTimeMinutes": 10,
        "difficulty": "ง่ายมาก",
        "caloriesPerServing": 320,
        "proteinGrams": 30,
        "carbsGrams": 14,
        "fatGrams": 16,
        "primaryAppliance": "หม้อหุงข้าว / หม้อต้ม",
        "ingredients": [
          { "name": "กุ้งสด", "category": "อาหารทะเล", "baseQuantity": 250, "unit": "กรัม", "unitCostTHB": 65 }
        ],
        "instructions": ["ขั้นตอน"]
      }
    }
  ]
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) throw new Error(`Gemini API Error: ${response.statusText}`);
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedJson = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed: AIPlanResponse = JSON.parse(cleanedJson);

    if (!parsed.days || !Array.isArray(parsed.days) || parsed.days.length === 0) {
      throw new Error('Invalid AI response structure');
    }

    const days: DayPlan[] = parsed.days.map((d, index) => ({
      dayIndex: index,
      dayLabel: d.dayLabel || `วันที่ ${index + 1}`,
      breakfast: mapPayloadToRecipe(d.breakfast, 'breakfast', index),
      lunch: mapPayloadToRecipe(d.lunch, 'lunch', index),
      dinner: mapPayloadToRecipe(d.dinner, 'dinner', index)
    }));

    return {
      id: `ai-plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      householdSize: preferences.householdSize,
      daysCount,
      budgetTHB: preferences.budgetTHB,
      selectedStore: preferences.selectedStore,
      selectedMoods: preferences.selectedMoods,
      selectedAppliances: preferences.selectedAppliances,
      activeMealTypes: ['breakfast', 'lunch', 'dinner'],
      days,
      isAIGenerated: true,
      aiProvider: 'gemini'
    };

  } catch (error) {
    console.warn('AI generation fallback to local Thai engine:', error);
    return generateLocalMealPlan(preferences);
  }
}
