import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RotateCw, 
  Check, 
  Flame, 
  Zap, 
  Heart, 
  BookOpen, 
  Plus, 
  Trash2, 
  ArrowLeft,
  X,
  Layers,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AISettings, ScannedFoodResult, Recipe } from '../types';
import { analyzeFoodImage, SAMPLE_DISH_LIST } from '../services/visionService';
import { RECIPES_DATABASE } from '../data/recipes';

const STORAGE_FOOD_LOG_KEY = 'menurec_daily_food_log_v1';

interface CalorieScannerProps {
  aiSettings: AISettings;
  onViewRecipeByName?: (name: string) => void;
}

export const CalorieScanner: React.FC<CalorieScannerProps> = ({
  aiSettings,
  onViewRecipeByName
}) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState<ScannedFoodResult | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Daily Log state
  const [dailyLog, setDailyLog] = useState<ScannedFoodResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FOOD_LOG_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_FOOD_LOG_KEY, JSON.stringify(dailyLog));
  }, [dailyLog]);

  // Start / Stop Camera Stream
  const startCamera = async (facing: 'environment' | 'user' = cameraFacing) => {
    setCameraError(null);
    stopCamera();
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError('ไม่สามารถเข้าถึงกล้องได้ กรุณาอนุญาตการใช้กล้อง หรือใช้วิธีอัปโหลดรูปภาพแทน');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const flipCamera = () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    if (cameraActive) {
      startCamera(nextFacing);
    }
  };

  // Capture image from live camera
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImage(dataUrl);
      stopCamera();
      triggerAnalyze(dataUrl);
    }
  };

  // Upload image from file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setCapturedImage(result);
      stopCamera();
      triggerAnalyze(result);
    };
    reader.readAsDataURL(file);
  };

  // Trigger Sample Dish scan
  const handleSampleScan = (dishName: string) => {
    setCapturedImage('sample');
    triggerAnalyze('sample', dishName);
  };

  // Run AI Vision Analysis
  const triggerAnalyze = async (imageSrc: string, hintDish?: string) => {
    setIsAnalyzing(true);
    setScanResult(null);
    setSavedSuccess(false);

    try {
      const result = await analyzeFoodImage(imageSrc, aiSettings, hintDish);
      setScanResult(result);
      try {
        confetti({
          particleCount: 30,
          spread: 45,
          origin: { y: 0.5 }
        });
      } catch {}
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Add to daily log
  const handleSaveToDailyLog = () => {
    if (!scanResult) return;
    setDailyLog(prev => [scanResult, ...prev]);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const removeDailyLogItem = (id: string) => {
    setDailyLog(prev => prev.filter(item => item.id !== id));
  };

  // Reset scanner
  const handleResetScanner = () => {
    setCapturedImage(null);
    setScanResult(null);
    stopCamera();
  };

  // Calorie summary for today
  const totalDailyCalories = dailyLog.reduce((sum, item) => sum + item.calories, 0);
  const dailyTargetCalories = 2000;
  const calPercent = Math.min(100, Math.round((totalDailyCalories / dailyTargetCalories) * 100));

  return (
    <div className="max-w-md mx-auto space-y-4 pb-16 text-xs">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs flex items-center justify-between">
        <div>
          <div className="font-bold text-sm text-stone-900 flex items-center space-x-1.5">
            <Camera className="w-4 h-4 text-stone-800" />
            <span>AI สแกนแคลอรี่ & โภชนาการ</span>
          </div>
          <p className="text-[11px] text-stone-500 mt-0.5">
            ถ่ายรูปหรืออัปโหลดจานอาหาร AI จะวิเคราะห์แคลอรี่ & สารอาหารทันที
          </p>
        </div>

        {dailyLog.length > 0 && (
          <div className="text-right shrink-0">
            <span className="text-[10px] text-stone-400 block">วันนี้สะสม</span>
            <span className="font-bold text-stone-900">{totalDailyCalories} kcal</span>
          </div>
        )}
      </div>

      {/* Main Camera / Preview / Scanning Area */}
      {!scanResult && !isAnalyzing ? (
        <div className="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-xs space-y-4">
          
          {/* Live Video Viewfinder or Placeholder */}
          <div className="relative w-full aspect-4/3 bg-stone-900 rounded-2xl overflow-hidden flex items-center justify-center">
            
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  autoPlay
                  muted
                  className="w-full h-full object-cover"
                />
                
                {/* Viewfinder Target Overlay */}
                <div className="absolute inset-8 border-2 border-white/40 rounded-2xl pointer-events-none flex items-center justify-center">
                  <span className="text-white/70 text-[11px] bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-xs">
                    วางจานอาหารให้อยู่ในกรอบ
                  </span>
                </div>

                {/* Flip camera button */}
                <button
                  type="button"
                  onClick={flipCamera}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition"
                  title="สลับกล้องหน้า/หลัง"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="text-center p-6 space-y-2 text-stone-400">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-stone-800 flex items-center justify-center text-2xl">
                  📸
                </div>
                <div className="font-semibold text-stone-300 text-xs">
                  เปิดกล้อง หรือ อัปโหลดภาพอาหาร
                </div>
                <p className="text-[10px] text-stone-500 max-w-xs">
                  ระบบจะตรวจจับชื่อเมนู คำนวณแคลอรี่ และแยกส่วนประกอบให้โดยอัตโนมัติ
                </p>
              </div>
            )}

            {cameraError && (
              <div className="absolute inset-4 bg-stone-900/90 rounded-xl p-4 flex items-center justify-center text-center text-red-300 text-xs">
                {cameraError}
              </div>
            )}
          </div>

          {/* Action Trigger Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {cameraActive ? (
              <button
                type="button"
                onClick={capturePhoto}
                className="col-span-2 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm flex items-center justify-center space-x-2 transition"
              >
                <Camera className="w-4 h-4" />
                <span>ถ่ายภาพและสแกนแคล</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startCamera()}
                className="py-2.5 rounded-xl bg-stone-900 hover:bg-black text-white font-bold transition flex items-center justify-center space-x-1.5 shadow-xs"
              >
                <Camera className="w-4 h-4" />
                <span>เปิดกล้องสแกน</span>
              </button>
            )}

            {!cameraActive && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold transition flex items-center justify-center space-x-1.5 border border-stone-200"
              >
                <Upload className="w-4 h-4" />
                <span>เลือกรูปจากคลัง</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          {/* Instant Sample Dishes */}
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            <span className="text-[11px] font-bold text-stone-600 block">
              หรือลองแตะเมนูตัวอย่างเพื่อทดสอบ:
            </span>
            <div className="flex flex-wrap gap-1">
              {SAMPLE_DISH_LIST.slice(0, 5).map(dish => (
                <button
                  key={dish.foodName}
                  type="button"
                  onClick={() => handleSampleScan(dish.thaiName)}
                  className="px-2.5 py-1 rounded-lg bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 transition text-[11px] flex items-center space-x-1"
                >
                  <span>{dish.emoji}</span>
                  <span>{dish.thaiName.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      ) : isAnalyzing ? (
        /* Scanning Laser Animation State */
        <div className="bg-white rounded-3xl p-8 border border-stone-200/80 shadow-xs text-center space-y-4">
          <div className="relative w-40 h-40 mx-auto rounded-2xl bg-stone-900 overflow-hidden flex items-center justify-center">
            {capturedImage && capturedImage !== 'sample' ? (
              <img src={capturedImage} alt="Food scan" className="w-full h-full object-cover opacity-60" />
            ) : (
              <span className="text-5xl">🍲</span>
            )}
            
            {/* Animated Laser Scanning Line */}
            <div className="absolute inset-x-0 h-1 bg-emerald-400 shadow-lg shadow-emerald-400 animate-bounce" />
          </div>

          <div className="space-y-1">
            <div className="font-bold text-sm text-stone-900 flex items-center justify-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
              <span>AI กำลังวิเคราะห์โภชนาการ...</span>
            </div>
            <p className="text-[11px] text-stone-400">
              กำลังประเมินสัดส่วนวัตถุดิบและคำนวณแคลอรี่
            </p>
          </div>
        </div>
      ) : scanResult ? (
        /* Scanned Result Nutrition Card */
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200/80 shadow-xs space-y-4 animate-in fade-in duration-200">
          
          {/* Header Food Title */}
          <div className="flex items-start justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-3xl shrink-0">
                {scanResult.emoji}
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                  ความแม่นยำ {Math.round(scanResult.confidence * 100)}%
                </span>
                <h3 className="font-display font-bold text-base text-stone-900 mt-0.5">
                  {scanResult.thaiName}
                </h3>
                <span className="text-[11px] text-stone-400 block">
                  {scanResult.portionSize}
                </span>
              </div>
            </div>

            <button
              onClick={handleResetScanner}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 transition"
              title="สแกนจานใหม่"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Big Calorie Box */}
          <div className="bg-stone-900 text-white rounded-2xl p-4 text-center space-y-1">
            <span className="text-[11px] text-stone-400 font-medium">พลังงานโดยประมาณ</span>
            <div className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
              {scanResult.calories} <span className="text-sm font-normal text-stone-400">kcal</span>
            </div>
            <div className="text-[10px] text-stone-300">
              คิดเป็น ~{Math.round((scanResult.calories / 2000) * 100)}% ของพลังงานที่แนะนำต่อวัน
            </div>
          </div>

          {/* Macro Breakdown Chips */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200/60">
              <span className="text-[10px] text-stone-500 block">โปรตีน (Protein)</span>
              <span className="font-bold text-stone-900 text-sm">{scanResult.proteinGrams}g</span>
            </div>

            <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200/60">
              <span className="text-[10px] text-stone-500 block">คาร์บ (Carbs)</span>
              <span className="font-bold text-stone-900 text-sm">{scanResult.carbsGrams}g</span>
            </div>

            <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200/60">
              <span className="text-[10px] text-stone-500 block">ไขมัน (Fat)</span>
              <span className="font-bold text-stone-900 text-sm">{scanResult.fatGrams}g</span>
            </div>
          </div>

          {/* Detected Ingredients */}
          <div className="space-y-1.5 bg-stone-50 rounded-xl p-3 border border-stone-100">
            <span className="font-bold text-stone-800 text-[11px] block">
              วัตถุดิบที่ตรวจพบในจาน:
            </span>
            <div className="flex flex-wrap gap-1">
              {scanResult.detectedIngredients.map((ing, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-stone-700 text-[10px]"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Health Insight Tip */}
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/60 text-[11px] text-emerald-950 space-y-0.5">
            <span className="font-bold text-emerald-800">💡 คำแนะนำทางโภชนาการ:</span>
            <p>{scanResult.healthTip}</p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleSaveToDailyLog}
              className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-xs cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>บันทึกเข้าสมุดแคลวันนี้แล้ว!</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>บันทึกเข้ารายการทานวันนี้</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetScanner}
              className="w-full py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs transition cursor-pointer"
            >
              ถ่าย / สแกนจานใหม่
            </button>
          </div>

        </div>
      ) : null}

      {/* Daily Food Log / Diary Section */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-bold text-stone-800 flex items-center space-x-1.5">
            <Flame className="w-3.5 h-3.5 text-stone-700" />
            <span>สมุดบันทึกแคลอรี่วันนี้</span>
          </div>

          <span className="text-xs font-bold text-stone-900">
            {totalDailyCalories} / {dailyTargetCalories} kcal
          </span>
        </div>

        {/* Daily progress bar */}
        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-stone-900 rounded-full transition-all duration-300"
            style={{ width: `${calPercent}%` }}
          />
        </div>

        {dailyLog.length === 0 ? (
          <p className="text-[11px] text-stone-400 text-center py-2 italic">
            ยังไม่มีรายการที่บันทึกวันนี้ สแกนจานอาหารเพื่อเริ่มนับแคลอรี่
          </p>
        ) : (
          <div className="divide-y divide-stone-100 pt-1">
            {dailyLog.map(item => (
              <div key={item.id} className="py-2 flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="text-base">{item.emoji}</span>
                  <div className="min-w-0">
                    <span className="font-semibold text-stone-900 block truncate">{item.thaiName}</span>
                    <span className="text-[10px] text-stone-400 block">P: {item.proteinGrams}g • C: {item.carbsGrams}g • F: {item.fatGrams}g</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0 ml-2">
                  <span className="font-bold text-stone-900 text-xs">
                    {item.calories} kcal
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDailyLogItem(item.id)}
                    className="p-1 text-stone-300 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
