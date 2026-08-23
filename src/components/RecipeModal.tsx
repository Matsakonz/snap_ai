import React, { useState } from 'react';
import { 
  X, 
  Users, 
  Check, 
  RefreshCw
} from 'lucide-react';
import { Recipe, KitchenAppliance } from '../types';
import { scaleRecipeForHousehold } from '../services/recipeEngine';

interface RecipeModalProps {
  recipe: Recipe | null;
  dayLabel?: string;
  mealLabel?: string;
  householdSize: number;
  onClose: () => void;
  onOpenSwapModal?: () => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  recipe,
  dayLabel,
  mealLabel,
  householdSize: initialHouseholdSize,
  onClose,
  onOpenSwapModal
}) => {
  if (!recipe) return null;

  const [currentServings, setCurrentServings] = useState<number>(initialHouseholdSize);
  const [activeAppliance, setActiveAppliance] = useState<KitchenAppliance>(recipe.primaryAppliance);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});

  const scaledData = scaleRecipeForHousehold(recipe, currentServings);

  const availableAdaptations: KitchenAppliance[] = [recipe.primaryAppliance];
  if (recipe.applianceAdaptations) {
    Object.keys(recipe.applianceAdaptations).forEach(app => {
      if (!availableAdaptations.includes(app as KitchenAppliance)) {
        availableAdaptations.push(app as KitchenAppliance);
      }
    });
  }

  const currentInstructions = (activeAppliance !== recipe.primaryAppliance && recipe.applianceAdaptations?.[activeAppliance])
    ? recipe.applianceAdaptations[activeAppliance]!
    : recipe.instructions;

  const toggleCheckIngredient = (id: string) => {
    setCheckedIngredients(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header Banner */}
        <div className="p-4 bg-stone-900 text-white shrink-0 relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center space-x-3 pr-6">
            <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-2xl shrink-0">
              {recipe.imageEmoji}
            </div>

            <div>
              <div className="flex items-center space-x-1.5">
                {mealLabel && (
                  <span className="text-[10px] font-bold bg-white/20 text-white px-1.5 py-0.2 rounded">
                    {mealLabel}
                  </span>
                )}
                {dayLabel && (
                  <span className="text-[10px] font-bold text-stone-400">
                    {dayLabel}
                  </span>
                )}
              </div>
              
              <h2 className="font-display text-base font-bold leading-snug mt-0.5">
                {recipe.name}
              </h2>
              <div className="flex items-center space-x-2 text-[10px] text-stone-300 mt-0.5">
                <span>⏱️ {totalTime} นาที</span>
                <span>•</span>
                <span>🔥 {recipe.caloriesPerServing} kcal</span>
                <span>•</span>
                <span>💪 {recipe.proteinGrams}g โปรตีน</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 space-y-4 flex-1 text-xs">
          
          {/* Servings Scaler */}
          <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-800 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-stone-600" />
                <span>คำนวณวัตถุดิบสำหรับ:</span>
              </span>
              <span className="font-bold text-stone-900 bg-white px-2 py-0.5 rounded border border-stone-200">
                {currentServings} คน (~฿{scaledData.totalRecipeCostTHB})
              </span>
            </div>

            <div className="flex items-center space-x-1">
              {[1, 2, 4, 7, 10].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCurrentServings(n)}
                  className={`flex-1 py-1 rounded-lg font-bold transition text-xs border cursor-pointer ${
                    currentServings === n
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {n} คน
                </button>
              ))}
            </div>
          </div>

          {/* Scaled Ingredients */}
          <div className="space-y-1.5">
            <h3 className="font-bold text-stone-900 text-xs border-b border-stone-100 pb-1 flex items-center justify-between">
              <span>วัตถุดิบ ({currentServings} ที่)</span>
              <span className="text-[10px] font-normal text-stone-400">แตะเพื่อติ๊กของที่มี</span>
            </h3>

            <div className="space-y-1">
              {scaledData.scaledIngredients.map(ing => {
                const isChecked = !!checkedIngredients[ing.id];
                return (
                  <div
                    key={ing.id}
                    onClick={() => toggleCheckIngredient(ing.id)}
                    className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer transition ${
                      isChecked 
                        ? 'bg-stone-100/60 border-stone-200 text-stone-400 line-through'
                        : 'bg-white border-stone-200/80 hover:border-stone-400 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                        isChecked ? 'bg-stone-900 border-stone-900 text-white' : 'border-stone-300'
                      }`}>
                        {isChecked && <Check className="w-2.5 h-2.5" />}
                      </div>
                      <span className="font-medium">{ing.name}</span>
                    </div>

                    <span className="font-bold text-stone-900">
                      {ing.formattedQuantity} {ing.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-1.5">
            <h3 className="font-bold text-stone-900 text-xs border-b border-stone-100 pb-1">
              วิธีทำ ({activeAppliance})
            </h3>

            <div className="space-y-1.5">
              {currentInstructions.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-2 p-2 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-4 h-4 rounded-full bg-stone-900 text-white font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <p className="text-[11px] text-stone-700 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Chef Tip */}
          {recipe.chefTips && recipe.chefTips.length > 0 && (
            <div className="p-2.5 rounded-xl bg-stone-100 border border-stone-200/60 text-[10px] text-stone-700">
              <span className="font-bold text-stone-900">💡 ทริก: </span>
              <span>{recipe.chefTips[0]}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          {onOpenSwapModal && (
            <button
              onClick={() => {
                onClose();
                onOpenSwapModal();
              }}
              className="flex items-center space-x-1 px-3 py-1 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>เปลี่ยนเมนูนี้</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="ml-auto px-4 py-1.5 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold transition cursor-pointer"
          >
            ปิด
          </button>
        </div>

      </div>

    </div>
  );
};
