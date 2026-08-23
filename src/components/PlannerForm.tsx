import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Users, 
  Store, 
  Flame, 
  Check, 
  Plus, 
  Minus,
  Calendar,
  UtensilsCrossed,
  Coins,
  Clock
} from 'lucide-react';
import { 
  UserPreferences, 
  MealMood, 
  KitchenAppliance
} from '../types';
import { GROCERY_STORES } from '../data/stores';

interface PlannerFormProps {
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

const ALL_MOODS: { id: MealMood; label: string }[] = [
  { id: 'อร่อยง่ายสบายท้อง', label: 'ง่ายๆ สบายท้อง' },
  { id: 'ด่วนทันใจ (<20 นาที)', label: 'ด่วนทันใจ (<20 นาที)' },
  { id: 'ประหยัดงบสุดคุ้ม', label: 'ประหยัดงบสุดคุ้ม' },
  { id: 'คลีนเพื่อสุขภาพ', label: 'คลีนเพื่อสุขภาพ' },
  { id: 'โปรตีนสูง/เน้นกล้าม', label: 'โปรตีนสูง / เน้นเนื้อ' },
  { id: 'รสแซ่บจัดจ้าน', label: 'รสแซ่บจัดจ้าน' },
  { id: 'เด็กทานง่าย', label: 'เด็กทานง่าย' },
  { id: 'มังสวิรัติ/สายผัก', label: 'มังสวิรัติ / สายผัก' },
];

const ALL_APPLIANCES: { id: KitchenAppliance; label: string }[] = [
  { id: 'เตาแก๊ส / กระทะ', label: 'เตาแก๊ส / กระทะ' },
  { id: 'หม้อทอดไร้น้ำมัน (Air Fryer)', label: 'หม้อทอดไร้น้ำมัน' },
  { id: 'หม้อหุงข้าว / หม้อต้ม', label: 'หม้อหุงข้าว / หม้อต้ม' },
  { id: 'ไมโครเวฟ', label: 'ไมโครเวฟ' },
  { id: 'เตาอบ', label: 'เตาอบ' },
];

const DAY_OPTIONS = [3, 5, 7, 10, 14];

export const PlannerForm: React.FC<PlannerFormProps> = ({
  preferences,
  setPreferences,
  onGenerate,
  isGenerating
}) => {
  const [budgetInput, setBudgetInput] = useState<string>(preferences.budgetTHB ? preferences.budgetTHB.toString() : '2000');

  useEffect(() => {
    setBudgetInput(preferences.budgetTHB.toString());
  }, [preferences.budgetTHB]);

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBudgetInput(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      setPreferences(prev => ({ ...prev, budgetTHB: parsed }));
    }
  };

  const handleDaysSelect = (days: number) => {
    setPreferences(prev => ({ ...prev, daysCount: days }));
  };

  // 3 meals per day
  const totalMealsCount = preferences.householdSize * (preferences.daysCount || 7) * 3;
  const costPerPersonPerMeal = totalMealsCount > 0 ? Math.round(preferences.budgetTHB / totalMealsCount) : 0;

  const toggleMood = (mood: MealMood) => {
    setPreferences(prev => {
      const exists = prev.selectedMoods?.includes(mood);
      return {
        ...prev,
        selectedMoods: exists
          ? prev.selectedMoods.filter(m => m !== mood)
          : [...(prev.selectedMoods || []), mood]
      };
    });
  };

  const toggleAppliance = (app: KitchenAppliance) => {
    setPreferences(prev => {
      const exists = prev.selectedAppliances?.includes(app);
      if (exists && prev.selectedAppliances.length === 1) return prev;
      return {
        ...prev,
        selectedAppliances: exists
          ? prev.selectedAppliances.filter(a => a !== app)
          : [...(prev.selectedAppliances || []), app]
      };
    });
  };

  const adjustHousehold = (delta: number) => {
    setPreferences(prev => ({
      ...prev,
      householdSize: Math.max(1, Math.min(20, prev.householdSize + delta))
    }));
  };

  return (
    <div className="max-w-md mx-auto space-y-3.5 pb-16 text-xs">
      
      {/* 1. เลือกจำนวนวัน (Days Count) & มื้ออาหาร */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between font-bold text-stone-800">
          <span className="flex items-center space-x-1.5">
            <Calendar className="w-4 h-4 text-stone-700" />
            <span>จำนวนวันที่ต้องการจัดสำรับ</span>
          </span>
          <span className="text-stone-900 bg-stone-100 px-2 py-0.5 rounded font-mono">
            {preferences.daysCount || 7} วัน (วันละ 3 มื้อ)
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          {DAY_OPTIONS.map(days => (
            <button
              key={days}
              type="button"
              onClick={() => handleDaysSelect(days)}
              className={`flex-1 py-1.5 rounded-xl font-bold transition border cursor-pointer ${
                preferences.daysCount === days
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {days} วัน
            </button>
          ))}
        </div>

        {/* 3 Meals Indicator */}
        <div className="flex items-center space-x-2 pt-1 text-[11px] text-stone-500 font-medium">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          <span>จัดครบ 3 มื้อ: <strong>เช้า</strong> + <strong>กลางวัน</strong> + <strong>เย็น</strong></span>
        </div>
      </div>

      {/* 2. จำนวนคน & งบประมาณ (Household & Budget Editable) */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* คนทาน */}
        <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between font-bold text-stone-800">
            <span className="flex items-center space-x-1">
              <Users className="w-3.5 h-3.5 text-stone-700" />
              <span>คนทาน</span>
            </span>
            <span className="text-stone-900">{preferences.householdSize} คน</span>
          </div>

          <div className="flex items-center justify-between bg-stone-50 rounded-xl p-1 border border-stone-200/60">
            <button
              type="button"
              onClick={() => adjustHousehold(-1)}
              disabled={preferences.householdSize <= 1}
              className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-bold text-base text-stone-900">
              {preferences.householdSize}
            </span>
            <button
              type="button"
              onClick={() => adjustHousehold(1)}
              disabled={preferences.householdSize >= 20}
              className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* งบประมาณ (Editable freely) */}
        <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between font-bold text-stone-800">
            <span className="flex items-center space-x-1">
              <Coins className="w-3.5 h-3.5 text-stone-700" />
              <span>งบซื้อกับข้าว</span>
            </span>
          </div>

          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400 font-bold">฿</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="2000"
              value={budgetInput}
              onChange={handleBudgetChange}
              className="w-full pl-6 pr-2 py-1 bg-stone-50 border border-stone-200 rounded-xl font-bold text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-800"
            />
          </div>
          <div className="text-[10px] text-stone-400 text-right">
            ~฿{costPerPersonPerMeal} / มื้อ / คน
          </div>
        </div>

      </div>

      {/* 3. ตลาด / ซูเปอร์มาร์เก็ต */}
      <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs space-y-2">
        <div className="font-bold text-stone-800 flex items-center space-x-1">
          <Store className="w-3.5 h-3.5 text-stone-700" />
          <span>ตลาด / ห้างประจำ</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {GROCERY_STORES.map(store => {
            const isSelected = preferences.selectedStore === store.id;
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => setPreferences(prev => ({ ...prev, selectedStore: store.id }))}
                className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                  isSelected
                    ? 'border-stone-900 bg-stone-900 text-white font-bold'
                    : 'border-stone-200 text-stone-700 bg-stone-50 hover:bg-stone-100'
                }`}
              >
                <div className="text-base leading-none mb-1">{store.icon}</div>
                <div className="text-[11px] truncate">{store.name.split(' ')[0]}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. สไตล์รสชาติ & ความชอบ */}
      <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs space-y-2">
        <div className="flex items-center justify-between font-bold text-stone-800">
          <span className="flex items-center space-x-1">
            <UtensilsCrossed className="w-3.5 h-3.5 text-stone-700" />
            <span>สไตล์อาหารที่ชอบ</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_MOODS.map(mood => {
            const isSelected = preferences.selectedMoods?.includes(mood.id);
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => toggleMood(mood.id)}
                className={`px-2.5 py-1 rounded-lg text-xs transition border cursor-pointer ${
                  isSelected
                    ? 'bg-stone-800 text-white border-stone-800 font-semibold'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {mood.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. อุปกรณ์ครัว */}
      <div className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-xs space-y-2">
        <div className="font-bold text-stone-800 flex items-center space-x-1">
          <Flame className="w-3.5 h-3.5 text-stone-700" />
          <span>อุปกรณ์ครัวที่มี</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_APPLIANCES.map(app => {
            const isChecked = preferences.selectedAppliances?.includes(app.id);
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => toggleAppliance(app.id)}
                className={`px-2.5 py-1 rounded-lg text-xs transition border flex items-center space-x-1 cursor-pointer ${
                  isChecked
                    ? 'bg-stone-800 text-white border-stone-800 font-semibold'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <span>{app.label}</span>
                {isChecked && <Check className="w-3 h-3 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={onGenerate}
        disabled={isGenerating}
        className="w-full py-3 rounded-2xl bg-stone-900 hover:bg-black active:scale-[0.99] font-bold text-white text-sm shadow-sm flex items-center justify-center space-x-2 transition disabled:opacity-50 cursor-pointer"
      >
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>กำลังจัดสำรับ {preferences.daysCount || 7} วัน (3 มื้อ/วัน)...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>จัดสำรับ {preferences.daysCount || 7} วัน (3 มื้อ/วัน) & รายการจ่ายตลาด</span>
          </>
        )}
      </button>

    </div>
  );
};
