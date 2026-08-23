import React from 'react';
import { ChefHat, ShoppingBag, Calendar, Sliders, Camera } from 'lucide-react';
import { UserPreferences } from '../types';

interface HeaderProps {
  activeTab: 'calendar' | 'scanner' | 'grocery' | 'planner';
  setActiveTab: (tab: 'calendar' | 'scanner' | 'grocery' | 'planner') => void;
  preferences: UserPreferences;
  groceryItemCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  groceryItemCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          
          {/* Logo */}
          <div 
            className="flex items-center space-x-1.5 cursor-pointer" 
            onClick={() => setActiveTab('calendar')}
          >
            <div className="w-7 h-7 rounded-lg bg-stone-900 flex items-center justify-center text-white shrink-0">
              <ChefHat className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-sm text-stone-900 tracking-tight hidden xs:inline">
              Menu<span className="text-stone-500">Rec</span>
            </span>
          </div>

          {/* Clean Segmented Navigation: เมนู | สแกนแคล | จ่ายตลาด | ตั้งค่า */}
          <nav className="flex items-center p-0.5 bg-stone-100 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg transition ${
                activeTab === 'calendar'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>เมนู</span>
            </button>

            <button
              onClick={() => setActiveTab('scanner')}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg transition ${
                activeTab === 'scanner'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5 text-emerald-700" />
              <span>สแกนแคล</span>
            </button>

            <button
              onClick={() => setActiveTab('grocery')}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg transition relative ${
                activeTab === 'grocery'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>จ่ายตลาด</span>
              {groceryItemCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('planner')}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg transition ${
                activeTab === 'planner'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>ตั้งค่า</span>
            </button>
          </nav>

        </div>
      </div>
    </header>
  );
};
