import React, { useState } from 'react';
import { 
  Clock, 
  RefreshCw, 
  ChevronRight, 
  ShoppingBag,
  Sliders,
  Sparkles,
  Sun,
  Sunset,
  Sunrise,
  Utensils
} from 'lucide-react';
import { MealPlan, Recipe, MealType } from '../types';
import { GET_STORE_BY_ID } from '../data/stores';

interface WeeklyCalendarProps {
  mealPlan: MealPlan;
  onSelectRecipe: (recipe: Recipe, dayLabel: string, mealLabel: string) => void;
  onOpenSwapModal: (dayIndex: number, mealType: MealType) => void;
  onNavigateToGrocery: () => void;
  onNavigateToPlanner: () => void;
  onRegenerateAll: () => void;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  mealPlan,
  onSelectRecipe,
  onOpenSwapModal,
  onNavigateToGrocery,
  onNavigateToPlanner,
  onRegenerateAll
}) => {
  const store = GET_STORE_BY_ID(mealPlan.selectedStore);
  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);

  const MEAL_CONFIG: { type: MealType; label: string; icon: any; color: string }[] = [
    { type: 'breakfast', label: 'มื้อเช้า', icon: Sunrise, color: 'text-amber-600 bg-amber-50' },
    { type: 'lunch', label: 'มื้อกลางวัน', icon: Sun, color: 'text-orange-600 bg-orange-50' },
    { type: 'dinner', label: 'มื้อเย็น', icon: Sunset, color: 'text-indigo-600 bg-indigo-50' },
  ];

  // Calculate daily totals for selected day
  const currentDay = mealPlan.days[activeDayIdx] || mealPlan.days[0];
  const dayMeals = [currentDay.breakfast, currentDay.lunch, currentDay.dinner].filter(Boolean);
  const dayCalories = dayMeals.reduce((sum, r) => sum + r.caloriesPerServing, 0);
  const dayProtein = dayMeals.reduce((sum, r) => sum + r.proteinGrams, 0);

  return (
    <div className="max-w-md mx-auto space-y-3.5 pb-16 text-xs">
      
      {/* Top Header Summary */}
      <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-stone-900">
            สำรับ {mealPlan.days.length} วัน (วันละ 3 มื้อ) • {mealPlan.householdSize} คน
          </div>
          <div className="text-[11px] text-stone-500 mt-0.5 flex items-center space-x-1.5 font-medium">
            <span>🛒 {store.name.split(' ')[0]}</span>
            <span>•</span>
            <span>งบ ฿{mealPlan.budgetTHB.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={onNavigateToPlanner}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
            title="ปรับแต่งตั้งค่า"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onNavigateToGrocery}
            className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold shadow-xs flex items-center space-x-1 transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>จ่ายตลาด</span>
          </button>
        </div>
      </div>

      {/* Horizontal Day Selector Pills */}
      <div className="flex items-center space-x-1 overflow-x-auto pb-1 scrollbar-none">
        {mealPlan.days.map((day, idx) => {
          const isActive = idx === activeDayIdx;
          const shortName = day.dayLabel.includes('(')
            ? day.dayLabel.split('(')[1].replace(')', '').replace('วัน', '')
            : day.dayLabel.replace('วัน', '');

          return (
            <button
              key={day.dayIndex}
              type="button"
              onClick={() => setActiveDayIdx(idx)}
              className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 border ${
                isActive
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              <div>{shortName}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Nutrition Bar */}
      <div className="bg-stone-900 text-white rounded-2xl p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Utensils className="w-4 h-4 text-emerald-400" />
          <span className="font-bold">{currentDay.dayLabel}</span>
        </div>
        <div className="flex items-center space-x-2 text-[11px] text-stone-300">
          <span>🔥 ~{dayCalories} kcal</span>
          <span>•</span>
          <span>💪 โปรตีน ~{dayProtein}g</span>
        </div>
      </div>

      {/* 3 Meals Cards for Selected Day */}
      <div className="space-y-2.5">
        {MEAL_CONFIG.map(({ type, label, icon: Icon, color }) => {
          const recipe = currentDay[type];
          if (!recipe) return null;

          const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

          return (
            <div
              key={type}
              className="bg-white rounded-2xl border border-stone-200/80 p-3 hover:border-stone-400 transition shadow-xs flex items-center justify-between gap-2.5"
            >
              {/* Left Recipe Info */}
              <div 
                onClick={() => onSelectRecipe(recipe, currentDay.dayLabel, label)}
                className="flex items-center space-x-3 min-w-0 flex-1 cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-stone-100 flex items-center justify-center text-xl shrink-0">
                  {recipe.imageEmoji}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5 mb-0.5">
                    <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] flex items-center space-x-0.5 ${color}`}>
                      <Icon className="w-2.5 h-2.5 mr-0.5" />
                      <span>{label}</span>
                    </span>
                  </div>

                  <h3 className="font-bold text-stone-900 text-xs sm:text-sm truncate">
                    {recipe.name}
                  </h3>

                  <div className="flex items-center space-x-2 text-[10px] text-stone-400 mt-0.5">
                    <span className="flex items-center">
                      <Clock className="w-2.5 h-2.5 mr-0.5 text-stone-400" /> {totalTime}น.
                    </span>
                    <span>•</span>
                    <span>{recipe.caloriesPerServing} kcal</span>
                    <span>•</span>
                    <span className="text-stone-700 font-medium">{recipe.proteinGrams}g โปรตีน</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenSwapModal(activeDayIdx, type)}
                  title="สลับเมนูนี้"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe, currentDay.dayLabel, label)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="pt-2 flex items-center justify-between text-xs">
        <button
          onClick={onNavigateToPlanner}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition cursor-pointer"
        >
          ⚙️ ปรับจำนวนวัน / คนทาน
        </button>

        <button
          onClick={() => {
            onRegenerateAll();
          }}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-black text-white font-bold transition shadow-xs cursor-pointer active:scale-[0.98]"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>สุ่มสำรับใหม่ทั้งหมด 🎲</span>
        </button>
      </div>

    </div>
  );
};
