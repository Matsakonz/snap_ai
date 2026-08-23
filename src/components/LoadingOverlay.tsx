import React, { useState, useEffect } from 'react';
import { Sparkles, UtensilsCrossed, ChefHat } from 'lucide-react';

interface LoadingOverlayProps {
  isOpen: boolean;
  daysCount: number;
  householdSize: number;
}

const LOADING_STEPS = [
  'กำลังเลือกสรรเมนูอาหารไทยยอดนิยม...',
  'กำลังจัดสำรับครบ 3 มื้อ (เช้า • กลางวัน • เย็น)...',
  'กำลังคำนวณสัดส่วนโภชนาการและแคลอรี่...',
  'กำลังรวมรายการวัตถุดิบและจัดหมวดจ่ายตลาด...',
  'พร้อมเสิร์ฟสำรับของคุณแล้ว!'
];

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isOpen,
  daysCount,
  householdSize
}) => {
  if (!isOpen) return null;

  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    setStepIndex(0);
    setProgress(15);

    const stepInterval = setInterval(() => {
      setStepIndex(prev => {
        const next = prev + 1;
        if (next < LOADING_STEPS.length) return next;
        return prev;
      });
    }, 450);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev < 92) return prev + Math.floor(Math.random() * 15) + 5;
        return prev;
      });
    }, 200);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [isOpen]);

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200 select-none">
      <div className="relative bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-stone-200 text-center space-y-5 animate-in zoom-in-95 duration-200">
        
        {/* Animated Cooking Icon Box */}
        <div className="relative w-20 h-20 mx-auto">
          {/* Pulsing Aura */}
          <div className="absolute inset-0 bg-emerald-100 rounded-3xl animate-ping opacity-60" />
          <div className="relative w-full h-full bg-stone-900 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-stone-900/20">
            <ChefHat className="w-10 h-10 animate-bounce text-emerald-400" />
          </div>
        </div>

        {/* Title & Dynamic Status */}
        <div className="space-y-1.5">
          <h3 className="font-display font-black text-lg text-stone-900 tracking-tight flex items-center justify-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
            <span>AI กำลังจัดสำรับอาหาร</span>
          </h3>
          <p className="text-xs text-stone-500">
            สำหรับ {householdSize} คน • {daysCount} วัน (วันละ 3 มื้อ)
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200/60">
            <div
              className="h-full bg-gradient-to-r from-stone-900 to-emerald-700 rounded-full transition-all duration-300 shadow-xs"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>

          {/* Current Step Text */}
          <div className="text-[11px] font-semibold text-stone-700 h-5 flex items-center justify-center">
            <span>{LOADING_STEPS[stepIndex]}</span>
          </div>
        </div>

        {/* Floating Dish Icons Animation */}
        <div className="flex items-center justify-center space-x-3 pt-1 text-xl opacity-80">
          <span className="animate-bounce" style={{ animationDelay: '0ms' }}>🥣</span>
          <span className="animate-bounce" style={{ animationDelay: '150ms' }}>🍛</span>
          <span className="animate-bounce" style={{ animationDelay: '300ms' }}>🍲</span>
          <span className="animate-bounce" style={{ animationDelay: '450ms' }}>🥗</span>
          <span className="animate-bounce" style={{ animationDelay: '600ms' }}>🐟</span>
        </div>

      </div>
    </div>
  );
};
