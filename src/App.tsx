import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  UserPreferences, 
  AISettings, 
  MealPlan, 
  Recipe,
  MealType
} from './types';
import { generateLocalMealPlan } from './services/recipeEngine';
import { generateAIMealPlan } from './services/aiService';
import { Header } from './components/Header';
import { PlannerForm } from './components/PlannerForm';
import { WeeklyCalendar } from './components/WeeklyCalendar';
import { GroceryArchitect } from './components/GroceryArchitect';
import { CalorieScanner } from './components/CalorieScanner';
import { RecipeModal } from './components/RecipeModal';
import { SwapRecipeModal } from './components/SwapRecipeModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { RECIPES_DATABASE } from './data/recipes';

const STORAGE_PREFS_KEY = 'menurec_thai_preferences_v4';
const STORAGE_PLAN_KEY = 'menurec_thai_meal_plan_v4';

const DEFAULT_PREFERENCES: UserPreferences = {
  householdSize: 7,
  daysCount: 7,
  budgetTHB: 2000,
  selectedStore: 'makro',
  selectedMoods: ['อร่อยง่ายสบายท้อง', 'ด่วนทันใจ (<20 นาที)', 'ประหยัดงบสุดคุ้ม'],
  selectedAppliances: ['เตาแก๊ส / กระทะ', 'หม้อทอดไร้น้ำมัน (Air Fryer)', 'หม้อหุงข้าว / หม้อต้ม'],
  activeMealTypes: ['breakfast', 'lunch', 'dinner'],
  excludePantryStaplesFromCost: false
};

// Securely loaded from environment variables (.env)
const envGeminiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const envGeminiModel = import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite';
const envOpenaiKey = import.meta.env.VITE_OPENAI_API_KEY || '';
const envOpenaiModel = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';

const AI_SETTINGS: AISettings = {
  provider: envGeminiKey ? 'gemini' : (envOpenaiKey ? 'openai' : 'local'),
  geminiApiKey: envGeminiKey,
  geminiModel: envGeminiModel,
  openaiApiKey: envOpenaiKey,
  openaiModel: envOpenaiModel
};

export function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const [mealPlan, setMealPlan] = useState<MealPlan>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PLAN_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateLocalMealPlan(DEFAULT_PREFERENCES);
  });

  const [activeTab, setActiveTab] = useState<'calendar' | 'scanner' | 'grocery' | 'planner'>('calendar');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [selectedDayLabel, setSelectedDayLabel] = useState<string | undefined>(undefined);
  const [selectedMealLabel, setSelectedMealLabel] = useState<string | undefined>(undefined);
  
  const [swapModalDayIndex, setSwapModalDayIndex] = useState<number | null>(null);
  const [swapModalMealType, setSwapModalMealType] = useState<MealType | null>(null);
  const [excludePantryStaples, setExcludePantryStaples] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(mealPlan));
  }, [mealPlan]);

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    const minDelayPromise = new Promise(resolve => setTimeout(resolve, 1400));

    try {
      let newPlan: MealPlan;
      if (AI_SETTINGS.geminiApiKey) {
        newPlan = await generateAIMealPlan(preferences, AI_SETTINGS);
      } else {
        newPlan = generateLocalMealPlan(preferences);
      }

      await minDelayPromise;
      setMealPlan(newPlan);
      setActiveTab('calendar');

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch {}

    } catch (err) {
      console.error('Error generating meal plan:', err);
      await minDelayPromise;
      const fallback = generateLocalMealPlan(preferences);
      setMealPlan(fallback);
      setActiveTab('calendar');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSwapRecipe = (dayIndex: number, mealType: MealType, newRecipe: Recipe) => {
    setMealPlan(prev => {
      const updatedDays = [...prev.days];
      updatedDays[dayIndex] = {
        ...updatedDays[dayIndex],
        [mealType]: newRecipe
      };
      return {
        ...prev,
        days: updatedDays
      };
    });
  };

  const handleOpenRecipeModal = (recipe: Recipe, dayLabel?: string, mealLabel?: string) => {
    setSelectedRecipe(recipe);
    setSelectedDayLabel(dayLabel);
    setSelectedMealLabel(mealLabel);
  };

  const handleOpenSwapModal = (dayIndex: number, mealType: MealType) => {
    setSwapModalDayIndex(dayIndex);
    setSwapModalMealType(mealType);
  };

  const handleViewRecipeByName = (foodName: string) => {
    const match = RECIPES_DATABASE.find(r => r.name.includes(foodName) || foodName.includes(r.name));
    if (match) {
      setSelectedRecipe(match);
      setSelectedMealLabel('สูตรอาหาร');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-stone-800 antialiased selection:bg-stone-200">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        preferences={preferences}
        groceryItemCount={mealPlan.days.length * 6}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-md w-full mx-auto px-3.5 pt-4">
        
        {activeTab === 'calendar' && (
          <WeeklyCalendar
            mealPlan={mealPlan}
            onSelectRecipe={handleOpenRecipeModal}
            onOpenSwapModal={handleOpenSwapModal}
            onNavigateToGrocery={() => setActiveTab('grocery')}
            onNavigateToPlanner={() => setActiveTab('planner')}
            onRegenerateAll={handleGeneratePlan}
          />
        )}

        {activeTab === 'scanner' && (
          <CalorieScanner
            aiSettings={AI_SETTINGS}
            onViewRecipeByName={handleViewRecipeByName}
          />
        )}

        {activeTab === 'grocery' && (
          <GroceryArchitect
            mealPlan={mealPlan}
            excludePantryStaples={excludePantryStaples}
            setExcludePantryStaples={setExcludePantryStaples}
          />
        )}

        {activeTab === 'planner' && (
          <PlannerForm
            preferences={preferences}
            setPreferences={setPreferences}
            onGenerate={handleGeneratePlan}
            isGenerating={isGenerating}
          />
        )}

      </main>

      {/* Fullscreen Centered Loading Overlay */}
      <LoadingOverlay
        isOpen={isGenerating}
        daysCount={preferences.daysCount || 7}
        householdSize={preferences.householdSize}
      />

      {/* Recipe Detail Modal */}
      <RecipeModal
        recipe={selectedRecipe}
        dayLabel={selectedDayLabel}
        mealLabel={selectedMealLabel}
        householdSize={preferences.householdSize}
        onClose={() => {
          setSelectedRecipe(null);
          setSelectedDayLabel(undefined);
          setSelectedMealLabel(undefined);
        }}
        onOpenSwapModal={() => {
          if (selectedDayLabel && selectedMealLabel) {
            const idx = mealPlan.days.findIndex(d => d.dayLabel === selectedDayLabel);
            const mType: MealType = selectedMealLabel.includes('เช้า') ? 'breakfast' : selectedMealLabel.includes('กลางวัน') ? 'lunch' : 'dinner';
            if (idx >= 0) handleOpenSwapModal(idx, mType);
          }
        }}
      />

      {/* Swap Recipe Modal with Real Gemini AI & Slot Machine Roulette */}
      <SwapRecipeModal
        isOpen={swapModalDayIndex !== null && swapModalMealType !== null}
        dayIndex={swapModalDayIndex}
        mealType={swapModalMealType}
        mealPlan={mealPlan}
        preferences={preferences}
        aiSettings={AI_SETTINGS}
        onClose={() => {
          setSwapModalDayIndex(null);
          setSwapModalMealType(null);
        }}
        onSwapRecipe={handleSwapRecipe}
      />

    </div>
  );
}

export default App;
