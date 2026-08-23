import React, { useState } from 'react';
import { X, Search, Sparkles, Shuffle, Check, Bot } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Recipe, MealPlan, MealType, AISettings, UserPreferences } from '../types';
import { RECIPES_DATABASE } from '../data/recipes';
import { generateSingleAIMeal } from '../services/aiService';

interface SwapRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayIndex: number | null;
  mealType: MealType | null;
  mealPlan: MealPlan;
  preferences: UserPreferences;
  aiSettings: AISettings;
  onSwapRecipe: (dayIndex: number, mealType: MealType, newRecipe: Recipe) => void;
}

export const SwapRecipeModal: React.FC<SwapRecipeModalProps> = ({
  isOpen,
  onClose,
  dayIndex,
  mealType,
  mealPlan,
  preferences,
  aiSettings,
  onSwapRecipe
}) => {
  if (!isOpen || dayIndex === null || !mealType) return null;

  const currentDay = mealPlan.days[dayIndex];
  const currentRecipe = currentDay[mealType];
  const [searchTerm, setSearchTerm] = useState('');
  
  // Animation & AI states
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [displayRollingRecipe, setDisplayRollingRecipe] = useState<Recipe>(currentRecipe || RECIPES_DATABASE[0]);
  const [revealWinner, setRevealWinner] = useState<Recipe | null>(null);

  const mealNameMap: Record<MealType, string> = {
    breakfast: 'มื้อเช้า',
    lunch: 'มื้อกลางวัน',
    dinner: 'มื้อเย็น'
  };

  const filteredRecipes = RECIPES_DATABASE.filter(r => {
    if (r.id === currentRecipe?.id) return false;
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // 1. Real Gemini AI Generation
  const handleGenerateAIMeal = async () => {
    if (isGeneratingAI || isShuffling) return;

    setIsGeneratingAI(true);
    setRevealWinner(null);

    try {
      const aiNewRecipe = await generateSingleAIMeal(
        mealType,
        currentDay.dayLabel,
        preferences,
        aiSettings
      );

      setDisplayRollingRecipe(aiNewRecipe);
      setRevealWinner(aiNewRecipe);

      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.5 }
        });
      } catch {}

      setTimeout(() => {
        onSwapRecipe(dayIndex, mealType, aiNewRecipe);
        onClose();
      }, 900);
    } catch (err) {
      console.error('AI generation error:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // 2. Fast Roulette Shuffle from recipes
  const handleRandomizeThisMeal = () => {
    if (isShuffling || isGeneratingAI) return;

    const candidates = RECIPES_DATABASE.filter(r => r.id !== currentRecipe?.id);
    if (candidates.length === 0) return;

    setIsShuffling(true);
    setRevealWinner(null);

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    let count = 0;
    const maxRolls = 14;
    const interval = setInterval(() => {
      count++;
      const randomTemp = candidates[Math.floor(Math.random() * candidates.length)];
      setDisplayRollingRecipe(randomTemp);

      if (count >= maxRolls) {
        clearInterval(interval);
        setDisplayRollingRecipe(chosen);
        setRevealWinner(chosen);
        setIsShuffling(false);

        try {
          confetti({
            particleCount: 40,
            spread: 50,
            origin: { y: 0.5 }
          });
        } catch {}

        setTimeout(() => {
          onSwapRecipe(dayIndex, mealType, chosen);
          onClose();
        }, 700);
      }
    }, 70);
  };

  const isBusy = isShuffling || isGeneratingAI;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150 select-none">
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="p-3.5 border-b border-stone-100 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold text-stone-500">
              เปลี่ยน{mealNameMap[mealType]} • {currentDay.dayLabel}
            </span>
            <h2 className="font-display text-sm font-bold text-stone-900">
              เลือกเมนู หรือ ให้ AI คิดเมนูใหม่
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={isBusy}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition cursor-pointer disabled:opacity-40"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Action Panel: Real AI Generation vs Roulette */}
        <div className="p-3 bg-stone-50 border-b border-stone-100 space-y-2 shrink-0">
          
          {isBusy || revealWinner ? (
            /* Live AI / Roulette Generating Status Box */
            <div className={`p-4 rounded-2xl border-2 transition-all duration-200 text-center space-y-2 ${
              revealWinner 
                ? 'bg-emerald-50/90 border-emerald-500 scale-[1.02] shadow-lg shadow-emerald-100' 
                : 'bg-stone-900 border-stone-800 text-white shadow-xl shadow-stone-900/20'
            }`}>
              <div className="flex items-center justify-center space-x-2 text-xs font-bold">
                {revealWinner ? (
                  <span className="text-emerald-700 flex items-center space-x-1">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>🎉 ได้เมนูใหม่เรียบร้อยแล้ว!</span>
                  </span>
                ) : isGeneratingAI ? (
                  <span className="text-emerald-400 flex items-center space-x-1.5 animate-pulse">
                    <Sparkles className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>🤖 Gemini AI กำลังคิดค้นสูตรเมนูใหม่...</span>
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center space-x-1.5 animate-pulse">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>⚡ กำลังสุ่มเมนูเด็ด...</span>
                  </span>
                )}
              </div>

              {/* Big Rolling Dish Card */}
              <div className="flex items-center justify-center space-x-3 py-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner transition-transform duration-75 ${
                  isBusy ? 'scale-110 rotate-3 bg-white/20' : 'scale-100 bg-white shadow-xs'
                }`}>
                  {displayRollingRecipe.imageEmoji}
                </div>
                <div className="text-left min-w-0 max-w-[200px]">
                  <div className={`font-bold text-sm truncate ${revealWinner ? 'text-stone-900' : 'text-white'}`}>
                    {displayRollingRecipe.name}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${revealWinner ? 'text-stone-500' : 'text-stone-300'}`}>
                    {displayRollingRecipe.caloriesPerServing} kcal • โปรตีน {displayRollingRecipe.proteinGrams}g
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Action Buttons: 1. Real Gemini AI Generator, 2. Fast Roulette */
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={handleGenerateAIMeal}
                className="w-full py-2.5 px-3 rounded-2xl bg-stone-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center space-x-2 transition shadow-sm cursor-pointer active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>✨ ให้ Gemini AI คิดค้นเมนูใหม่เฉพาะมื้อนี้</span>
              </button>

              <button
                type="button"
                onClick={handleRandomizeThisMeal}
                className="w-full py-2 px-3 rounded-xl bg-white hover:bg-stone-100 text-stone-700 font-semibold text-xs flex items-center justify-center space-x-1.5 border border-stone-200 transition cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-stone-500" />
                <span>🎲 สุ่มจากเมนูในคลัง (สล็อตแมชชีน)</span>
              </button>
            </div>
          )}

          {/* Search Input */}
          {!isBusy && (
            <div className="relative pt-1">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="หรือพิมพ์ค้นหาชื่อเมนู..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:ring-1 focus:ring-stone-800"
              />
            </div>
          )}
        </div>

        {/* Recipe Selection List */}
        <div className="overflow-y-auto p-2.5 space-y-1.5 flex-1 text-xs">
          {filteredRecipes.map(recipe => {
            const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
            return (
              <div
                key={recipe.id}
                onClick={() => {
                  if (isBusy) return;
                  onSwapRecipe(dayIndex, mealType, recipe);
                  onClose();
                }}
                className={`p-2 rounded-xl border border-stone-200/80 hover:border-stone-800 hover:bg-stone-50 cursor-pointer transition flex items-center justify-between space-x-2 ${
                  isBusy ? 'opacity-40 pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-stone-100 flex items-center justify-center text-lg shrink-0">
                    {recipe.imageEmoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-stone-900 text-xs truncate">
                      {recipe.name}
                    </h3>
                    <div className="text-[10px] text-stone-400 mt-0.5 flex items-center space-x-1 font-medium">
                      <span>{totalTime} น.</span>
                      <span>•</span>
                      <span>{recipe.caloriesPerServing} kcal</span>
                      <span>•</span>
                      <span className="text-stone-700">{recipe.proteinGrams}g โปรตีน</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-900 hover:text-white text-stone-700 text-xs font-bold transition shrink-0"
                >
                  เลือก
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-stone-50 border-t border-stone-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            disabled={isBusy}
            className="px-3 py-1 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold transition cursor-pointer disabled:opacity-40"
          >
            ยกเลิก
          </button>
        </div>

      </div>
    </div>
  );
};
