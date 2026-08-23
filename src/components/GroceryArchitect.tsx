import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Square, 
  Copy, 
  Printer, 
  Plus, 
  Trash2, 
  Check, 
  RotateCcw
} from 'lucide-react';
import { 
  MealPlan, 
  ConsolidatedGroceryItem, 
  GroceryCategory 
} from '../types';
import { consolidateGroceries, formatQuantity } from '../services/recipeEngine';
import { GET_STORE_BY_ID } from '../data/stores';

const STORAGE_GROCERY_CHECKED_KEY = 'menurec_grocery_checked_v3';

interface GroceryArchitectProps {
  mealPlan: MealPlan;
  excludePantryStaples: boolean;
  setExcludePantryStaples: (val: boolean) => void;
}

export const GroceryArchitect: React.FC<GroceryArchitectProps> = ({
  mealPlan,
  excludePantryStaples,
  setExcludePantryStaples
}) => {
  const store = GET_STORE_BY_ID(mealPlan.selectedStore);
  
  const initialConsolidated = consolidateGroceries(
    mealPlan,
    mealPlan.selectedStore,
    excludePantryStaples
  );

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_GROCERY_CHECKED_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customItems, setCustomItems] = useState<ConsolidatedGroceryItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<GroceryCategory>('ผักสด & สมุนไพร');
  const [copiedNotification, setCopiedNotification] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_GROCERY_CHECKED_KEY, JSON.stringify(checkedItems));
  }, [checkedItems]);

  const toggleCheck = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleResetChecks = () => {
    setCheckedItems({});
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: ConsolidatedGroceryItem = {
      id: `custom-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      totalQuantity: 1,
      unit: 'หน่วย',
      estimatedCostTHB: 30,
      isChecked: false,
      isPantryStaple: false,
      usedInRecipes: ['เพิ่มเอง']
    };

    setCustomItems(prev => [...prev, newItem]);
    setNewItemName('');
  };

  const removeCustomItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomItems(prev => prev.filter(item => item.id !== id));
  };

  const allItems = [...initialConsolidated.items, ...customItems];
  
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

  let totalLiveCost = 0;
  let purchasedCost = 0;
  let itemsPurchasedCount = 0;

  allItems.forEach(item => {
    const isChecked = !!checkedItems[item.id];
    
    if (!excludePantryStaples || !item.isPantryStaple) {
      totalLiveCost += item.estimatedCostTHB;
      if (isChecked) {
        purchasedCost += item.estimatedCostTHB;
        itemsPurchasedCount++;
      }
    }

    if (categorized[item.category]) {
      categorized[item.category].push(item);
    } else {
      categorized['ของแห้ง & อาหารกระป๋อง'].push(item);
    }
  });

  const budgetRatio = Math.min(100, Math.round((totalLiveCost / mealPlan.budgetTHB) * 100));

  const handleCopyToClipboard = () => {
    let text = `🛒 รายการจ่ายตลาด ${mealPlan.days.length} วัน (${store.name.split(' ')[0]})\n`;
    text += `สำหรับ: ${mealPlan.householdSize} คน | งบตั้งไว้: ฿${mealPlan.budgetTHB.toLocaleString()} | ประมาณการ: ฿${totalLiveCost.toLocaleString()}\n\n`;

    Object.entries(categorized).forEach(([cat, list]) => {
      if (list.length > 0) {
        text += `[ ${cat} ]\n`;
        list.forEach(item => {
          const checked = checkedItems[item.id] ? '✓' : '•';
          text += `${checked} ${item.name} ${formatQuantity(item.totalQuantity, item.unit)} ${item.unit} (~฿${item.estimatedCostTHB})\n`;
        });
        text += '\n';
      }
    });

    text += `สร้างด้วย MenuRec`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2500);
    });
  };

  return (
    <div className="max-w-md mx-auto space-y-3.5 pb-16 text-xs select-none">
      
      {/* Top Budget Summary */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-stone-500 text-[11px]">
              งบจ่ายตลาด {mealPlan.days.length} วัน ({store.name.split(' ')[0]})
            </div>
            <div className="text-base font-bold text-stone-900">
              ฿{totalLiveCost.toLocaleString()} <span className="text-xs font-normal text-stone-400">/ ฿{mealPlan.budgetTHB.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={handleCopyToClipboard}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-black text-white font-bold transition shadow-xs cursor-pointer"
            >
              {copiedNotification ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedNotification ? 'คัดลอกแล้ว' : 'ส่ง LINE'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
              title="พิมพ์ / บันทึก PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              totalLiveCost <= mealPlan.budgetTHB
                ? 'bg-stone-900'
                : 'bg-amber-600'
            }`}
            style={{ width: `${budgetRatio}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500">
          <span>ซื้อแล้ว: <strong>฿{purchasedCost.toLocaleString()}</strong> ({itemsPurchasedCount} รายการ)</span>
          {totalLiveCost <= mealPlan.budgetTHB ? (
            <span className="text-emerald-700 font-semibold">เหลืองบ ฿{(mealPlan.budgetTHB - totalLiveCost).toLocaleString()}</span>
          ) : (
            <span className="text-amber-700 font-semibold">เกิน ฿{(totalLiveCost - mealPlan.budgetTHB).toLocaleString()}</span>
          )}
        </div>

        {/* Pantry Staples Toggle & Reset */}
        <div className="flex items-center justify-between pt-1.5 border-t border-stone-100 text-[11px] text-stone-600">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={excludePantryStaples}
              onChange={e => setExcludePantryStaples(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-stone-900 focus:ring-stone-800"
            />
            <span>มีเครื่องปรุงติดครัวอยู่แล้ว</span>
          </label>

          {itemsPurchasedCount > 0 && (
            <button
              onClick={handleResetChecks}
              className="flex items-center space-x-1 text-stone-400 hover:text-stone-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>รีเซ็ตติ๊ก</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Add Custom Item */}
      <form onSubmit={handleAddCustomItem} className="flex items-center space-x-1.5">
        <input
          type="text"
          placeholder="เพิ่มของซื้อเพิ่ม (เช่น นม, กล้วยหอม)..."
          value={newItemName}
          onChange={e => setNewItemName(e.target.value)}
          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:ring-1 focus:ring-stone-800"
        />
        <select
          value={newItemCategory}
          onChange={e => setNewItemCategory(e.target.value as GroceryCategory)}
          className="px-2 py-1.5 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:ring-1 focus:ring-stone-800"
        >
          <option value="ผักสด & สมุนไพร">ผัก</option>
          <option value="เนื้อสัตว์ & ไข่ไก่">เนื้อสัตว์</option>
          <option value="ของแห้ง & อาหารกระป๋อง">ของแห้ง</option>
        </select>
        <button
          type="submit"
          className="p-1.5 rounded-xl bg-stone-900 hover:bg-black text-white transition shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Categorized Grocery List */}
      <div className="space-y-2.5">
        {(Object.entries(categorized) as [GroceryCategory, ConsolidatedGroceryItem[]][]).map(([category, items]) => {
          if (items.length === 0) return null;

          const catTotal = items.reduce((sum, i) => sum + i.estimatedCostTHB, 0);

          return (
            <div
              key={category}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs"
            >
              <div className="p-2.5 bg-stone-50 border-b border-stone-100 flex items-center justify-between text-xs">
                <span className="font-bold text-stone-900">{category}</span>
                <span className="font-semibold text-stone-500">~฿{catTotal}</span>
              </div>

              <div className="divide-y divide-stone-100 p-1 text-xs">
                {items.map(item => {
                  const isChecked = !!checkedItems[item.id];
                  const isCustom = item.id.startsWith('custom-');

                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`p-2.5 rounded-xl flex items-center justify-between cursor-pointer transition select-none ${
                        isChecked ? 'bg-stone-50 text-stone-400' : 'hover:bg-stone-50/80 text-stone-800'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                        <div 
                          className="shrink-0 cursor-pointer p-0.5"
                          onClick={(e) => toggleCheck(item.id, e)}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-700" />
                          ) : (
                            <Square className="w-4 h-4 text-stone-400 hover:text-stone-700" />
                          )}
                        </div>
                        <span className={`font-medium truncate ${isChecked ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                          {item.name}
                        </span>
                      </div>

                      <div className="text-right shrink-0 ml-2 flex items-center space-x-1.5">
                        <span className={`font-bold ${isChecked ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                          {formatQuantity(item.totalQuantity, item.unit)} {item.unit}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          ~฿{item.estimatedCostTHB}
                        </span>

                        {isCustom && (
                          <button
                            type="button"
                            onClick={(e) => removeCustomItem(item.id, e)}
                            className="p-1 text-stone-400 hover:text-red-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
