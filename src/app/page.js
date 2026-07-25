'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Activity, Leaf, AlertCircle, Info, XCircle, Globe, Zap, RefreshCw, X, ImageOff } from 'lucide-react';

const t = {
  en: {
    title: "Snap AI 👻",
    subtitle: "What's on your plate?",
    desc: "Snap a photo or upload an image of your meal to get a detailed nutritional breakdown and clean menu recommendations.",
    takePhoto: "Take Photo",
    uploadImage: "Upload Image",
    ready: "Analyzing your image...",
    analyzing: "Analyzing...",
    errorNoImg: "Please select or capture an image first.",
    errorAI: "Failed to analyze the image. Please try again with a clearer photo.",
    dish: "Identified Dish",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
    ingredients: "Raw Ingredients",
    cleanRec: "Clean Menu Recommendations",
    materials: "Materials Needed:",
    dailyInspo: "Today's Clean Inspirations",
    refreshInspo: "Refresh Ideas",
    closeBtn: "Close",
    another: "Analyze Another",
    loadingInspo: "Finding new recipes..."
  },
  th: {
    title: "Snap AI 👻",
    subtitle: "วันนี้คุณทานอะไร?",
    desc: "ถ่ายรูปหรืออัปโหลดภาพอาหารของคุณ เพื่อวิเคราะห์แคลอรี่ โภชนาการ และรับคำแนะนำเมนูคลีน",
    takePhoto: "ถ่ายรูปภาพ",
    uploadImage: "อัปโหลดรูปภาพ",
    ready: "กำลังวิเคราะห์รูปภาพของคุณ...",
    analyzing: "กำลังวิเคราะห์...",
    errorNoImg: "กรุณาเลือกหรือถ่ายรูปภาพก่อน",
    errorAI: "เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพ กรุณาลองใหม่อีกครั้งด้วยรูปที่ชัดเจนขึ้น",
    dish: "เมนูที่ตรวจพบ",
    protein: "โปรตีน (Protein)",
    carbs: "คาร์บ (Carbs)",
    fat: "ไขมัน (Fat)",
    ingredients: "วัตถุดิบในจานนี้",
    cleanRec: "แนะนำเมนูคลีน (Clean Menu)",
    materials: "วัตถุดิบที่ต้องใช้:",
    dailyInspo: "แรงบันดาลใจเมนูคลีนวันนี้",
    refreshInspo: "ค้นหาเมนูใหม่",
    closeBtn: "ปิด",
    another: "วิเคราะห์รูปอื่น",
    loadingInspo: "กำลังหาเมนูใหม่..."
  }
};

// คอมโพเนนต์สำหรับแสดงรูปภาพพร้อมระบบ Fallback กรณีภาพโหลดไม่ขึ้น
const FallbackImage = ({ src, alt, className, fallbackColor }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className={`flex items-center justify-center ${className} ${fallbackColor || 'bg-slate-200'}`}>
         <ImageOff className="text-slate-500 opacity-50" size={32} />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      onError={() => setImgError(true)}
    />
  );
};

export default function App() {
  const [lang, setLang] = useState('en'); 
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMimeType, setImageMimeType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  // สถานะสำหรับหน้าแรก
  const [displayMenus, setDisplayMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState(null); 
  const [loadingInspo, setLoadingInspo] = useState(false); 

  const fileInputRef = useRef(null);

  const fetchWithRetry = async (url, options, maxRetries = 5) => {
    const delays = [1000, 2000, 4000, 8000, 16000];
    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(url, options);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (err) {
        if (i === maxRetries - 1) throw err;
        await new Promise(resolve => setTimeout(resolve, delays[i]));
      }
    }
  };

  // ฟังก์ชันให้ Gemini สร้างเมนูคลีนแบบสุ่ม 2 เมนู
  const generateRandomCleanMenus = async (currentLang) => {
    setLoadingInspo(true);
    
    try {
      // เรียกใช้ API ของเราเองแทน! (ปลอดภัยและแก้ปัญหา 403)
      const generatedMenus = await fetchWithRetry('/api/menus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ lang: currentLang })
      });
        
      if (generatedMenus && Array.isArray(generatedMenus)) {
        const formattedMenus = generatedMenus.map((menu, index) => ({
          id: Date.now() + index,
          name: { [currentLang]: menu.name },
          cal: menu.cal,
          desc: { [currentLang]: menu.desc },
          image: `https://image.pollinations.ai/prompt/${encodeURIComponent("delicious healthy " + menu.imageKeyword + " food plating professional photography")}?width=800&height=600&nologo=true`,
          macros: menu.macros,
          ingredients: { [currentLang]: menu.ingredients },
          fallbackColor: menu.fallbackColor
        }));

        setDisplayMenus(formattedMenus);
      }
    } catch (err) {
      console.error("Failed to generate menus:", err);
      // Fallback กรณี API พัง
      if (displayMenus.length === 0) {
        setDisplayMenus([{
          id: 1,
          name: { en: "Avocado Toast", th: "ขนมปังอะโวคาโด" },
          cal: 250,
          desc: { en: "Healthy fats and fiber.", th: "ไขมันดีและไฟเบอร์สูง" },
          image: "https://image.pollinations.ai/prompt/delicious%20healthy%20avocado%20toast%20food%20photography?width=800&height=600&nologo=true",
          macros: { protein: "10g", carbs: "20g", fat: "15g" },
          ingredients: { en: ["Avocado", "Bread"], th: ["อะโวคาโด", "ขนมปัง"] },
          fallbackColor: "bg-green-200"
        }]);
      }
    } finally {
      setLoadingInspo(false);
    }
  };

  useEffect(() => {
    generateRandomCleanMenus(lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const handleRefreshInspo = () => {
    generateRandomCleanMenus(lang);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResult(null);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      const base64String = reader.result.split(',')[1];
      const mimeType = file.type;
      
      setImageBase64(base64String);
      setImageMimeType(mimeType);
      
      triggerAnalysis(base64String, mimeType);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (capture = false) => {
    if (fileInputRef.current) {
      if (capture) {
        fileInputRef.current.setAttribute('capture', 'environment');
      } else {
        fileInputRef.current.removeAttribute('capture');
      }
      fileInputRef.current.click();
    }
  };

  const triggerAnalysis = async (base64, mimeType) => {
    setLoading(true);
    setError(null);

    const promptLanguage = lang === 'th' ? "Thai language (ภาษาไทย)" : "English language";
    const prompt = `Analyze this food image and reply ONLY in ${promptLanguage}. Provide:
      1. The specific name of the dish.
      2. Estimated total calories based on STANDARD nutritional databases for a standard portion. Be precise and consistent.
      3. Estimated macronutrients (protein, carbs, fat) with units.
      4. A list of raw materials / ingredients used to make it, along with estimated quantities.
      5. IMPORTANT: Recommend 2 COMPLETELY DIFFERENT, DIVERSE, and RANDOM "Clean Food" alternative menus. Do NOT just repeat the same type of food. Be creative! For each clean menu, provide:
         - A brief description.
         - Estimated calories.
         - A list of raw materials/ingredients (and amounts) needed to make this clean menu.
    `;

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType,
                data: base64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1, 
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            dishName: { type: "STRING" },
            calories: { type: "NUMBER" },
            protein: { type: "STRING" },
            carbs: { type: "STRING" },
            fat: { type: "STRING" },
            rawMaterials: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  ingredient: { type: "STRING" },
                  amount: { type: "STRING" }
                },
                required: ["ingredient", "amount"]
              }
            },
            cleanMenus: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  name: { type: "STRING" },
                  description: { type: "STRING" },
                  calories: { type: "NUMBER" },
                  materials: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        ingredient: { type: "STRING" },
                        amount: { type: "STRING" }
                      },
                      required: ["ingredient", "amount"]
                    }
                  }
                },
                required: ["name", "description", "calories", "materials"]
              }
            }
          },
          required: ["dishName", "calories", "protein", "carbs", "fat", "rawMaterials", "cleanMenus"]
        }
      }
    };

    try {
      // 1. ส่งข้อมูลไปที่ Backend ของเรา
      const response = await fetch('/api/menus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: mimeType,
          lang: lang
        }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      // 🚨 จุดที่มักจะลืมกันคือบรรทัดนี้ครับ! ต้องประกาศ const data เพื่อรับค่า json จาก response ก่อน
      const data = await response.json(); 
      
      // 2. นำ data ที่ได้มาเซ็ตเข้า State เพื่อแสดงผลหน้าเว็บ
      setResult(data);
      
    } catch (err) {
      console.error(err);
      setError(t[lang].errorAI);
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setImagePreview(null);
    setImageBase64(null);
    setImageMimeType(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'th' : 'en');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12 relative">
      
      {/* Modal สำหรับแสดงรายละเอียดเมนูแนะนำ */}
      {selectedMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="relative h-48 w-full">
              <FallbackImage 
                src={selectedMenu.image} 
                alt={selectedMenu.name[lang] || selectedMenu.name[Object.keys(selectedMenu.name)[0]]} 
                className="w-full h-full object-cover" 
                fallbackColor={selectedMenu.fallbackColor}
              />
              <button 
                onClick={() => setSelectedMenu(null)}
                className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-md transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start gap-4 mb-3">
                <h3 className="text-xl font-black text-slate-900">
                  {selectedMenu.name[lang] || selectedMenu.name[Object.keys(selectedMenu.name)[0]]}
                </h3>
                <span className="text-sm font-black text-blue-700 bg-blue-100 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  {selectedMenu.cal} kcal
                </span>
              </div>
              <p className="text-slate-600 text-sm mb-5">
                {selectedMenu.desc[lang] || selectedMenu.desc[Object.keys(selectedMenu.desc)[0]]}
              </p>
              
              <div className="grid grid-cols-3 gap-2 mb-5">
                 <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <span className="block text-xs font-bold text-slate-500 uppercase">{t[lang].protein}</span>
                    <span className="font-black text-slate-800">{selectedMenu.macros.protein}</span>
                 </div>
                 <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <span className="block text-xs font-bold text-slate-500 uppercase">{t[lang].carbs}</span>
                    <span className="font-black text-slate-800">{selectedMenu.macros.carbs}</span>
                 </div>
                 <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <span className="block text-xs font-bold text-slate-500 uppercase">{t[lang].fat}</span>
                    <span className="font-black text-slate-800">{selectedMenu.macros.fat}</span>
                 </div>
              </div>

              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                <h4 className="font-bold text-sm text-slate-800 mb-2">{t[lang].materials}</h4>
                <ul className="space-y-1.5">
                  {(selectedMenu.ingredients[lang] || selectedMenu.ingredients[Object.keys(selectedMenu.ingredients)[0]]).map((ing, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={() => setSelectedMenu(null)}
                className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 rounded-xl transition-colors"
              >
                {t[lang].closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent tracking-tight">
              {t[lang].title}
            </h1>
          </div>
          
          <button 
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-sm font-bold transition-colors border border-blue-200 shadow-sm"
          >
            <Globe size={16} />
            {lang === 'en' ? 'THAI' : 'ENG'}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 shadow-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Upload/Preview Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-6 transition-all">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />

          {!imagePreview ? (
            <div className="p-8 sm:p-12 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -z-10 opacity-60 translate-x-1/2 -translate-y-1/2"></div>
              
              <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 text-blue-600 shadow-inner">
                <Camera size={40} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold mb-3 text-slate-800">{t[lang].subtitle}</h2>
              <p className="text-slate-500 mb-8 max-w-md mx-auto text-sm leading-relaxed">
                {t[lang].desc}
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={() => triggerFileInput(true)}
                  className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-2xl font-semibold transition-colors shadow-sm shadow-blue-200 active:scale-95"
                >
                  <Camera size={20} />
                  <span>{t[lang].takePhoto}</span>
                </button>
                <button
                  onClick={() => triggerFileInput(false)}
                  className="flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-6 py-3.5 rounded-2xl font-semibold transition-colors active:scale-95"
                >
                  <Upload size={20} />
                  <span>{t[lang].uploadImage}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="aspect-video sm:aspect-[21/9] w-full bg-slate-900 relative flex items-center justify-center overflow-hidden">
                <img
                  src={imagePreview}
                  alt="Food to analyze"
                  className={`w-full h-full object-cover transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-90'}`}
                />
                
                {/* ปุ่มปิด */}
                {!loading && (
                   <button 
                     onClick={clearSelection}
                     className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-colors z-10"
                   >
                     <XCircle size={24} />
                   </button>
                )}

                {/* Loading Overlay */}
                {loading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-xl flex items-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <span className="font-bold text-blue-700">{t[lang].analyzing}</span>
                     </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Clean Menus Generated by AI */}
        {!imagePreview && !result && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
            <div className="flex justify-between items-end mb-4 px-2">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Leaf size={20} className="text-emerald-500" />
                {t[lang].dailyInspo}
              </h3>
              <button 
                onClick={handleRefreshInspo}
                disabled={loadingInspo}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw size={14} className={loadingInspo ? "animate-spin" : ""} />
                {loadingInspo ? t[lang].loadingInspo : t[lang].refreshInspo}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative min-h-[160px]">
              {loadingInspo && displayMenus.length === 0 ? (
                 <div className="absolute inset-0 flex items-center justify-center">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                 </div>
              ) : (
                displayMenus.map((menu) => (
                  <div 
                    key={menu.id} 
                    onClick={() => setSelectedMenu(menu)}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all hover:border-blue-300 overflow-hidden cursor-pointer group"
                  >
                    <div className="h-32 w-full overflow-hidden relative">
                      <FallbackImage 
                        src={menu.image} 
                        alt={menu.name[lang] || menu.name[Object.keys(menu.name)[0]]} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        fallbackColor={menu.fallbackColor}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                         <h4 className="font-bold text-white leading-tight max-w-[70%] drop-shadow-md">
                           {menu.name[lang] || menu.name[Object.keys(menu.name)[0]]}
                         </h4>
                         <div className="bg-white/20 backdrop-blur-md text-white font-bold text-xs px-2.5 py-1 rounded-lg">
                           {menu.cal} kcal
                         </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-slate-500 line-clamp-2">
                         {menu.desc[lang] || menu.desc[Object.keys(menu.desc)[0]]}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Results Section (แสดงเมื่อวิเคราะห์เสร็จ) */}
        {result && !loading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Overview & Macros Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-100 to-transparent rounded-bl-full -z-10 opacity-60"></div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
                <div>
                  <p className="text-blue-600 font-bold text-sm tracking-wider uppercase mb-1">{t[lang].dish}</p>
                  <h2 className="text-3xl font-black text-slate-900">{result.dishName}</h2>
                </div>
                <div className="bg-blue-50 text-blue-700 px-5 py-3 rounded-2xl flex items-baseline gap-1 border border-blue-100 shadow-inner">
                  <span className="text-4xl font-black">{result.calories}</span>
                  <span className="font-bold text-sm">kcal</span>
                </div>
              </div>

              {/* Macros Grid */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{t[lang].protein}</span>
                  <span className="text-xl font-black text-slate-800">{result.protein}</span>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{t[lang].carbs}</span>
                  <span className="text-xl font-black text-slate-800">{result.carbs}</span>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{t[lang].fat}</span>
                  <span className="text-xl font-black text-slate-800">{result.fat}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Raw Materials / Ingredients */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6 text-emerald-600">
                  <Leaf size={24} />
                  <h3 className="text-xl font-black text-slate-900">{t[lang].ingredients}</h3>
                </div>
                <ul className="space-y-3">
                  {result.rawMaterials.map((item, index) => (
                    <li key={index} className="flex justify-between items-center py-2.5 border-b border-slate-100 last:border-0 group">
                      <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">{item.ingredient}</span>
                      <span className="text-sm font-bold text-slate-500 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">{item.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Clean Menus with Materials from AI */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 bg-gradient-to-br from-white to-blue-50/40">
                <div className="flex items-center gap-2 mb-6 text-blue-600">
                  <Activity size={24} />
                  <h3 className="text-xl font-black text-slate-900">{t[lang].cleanRec}</h3>
                </div>
                <div className="space-y-4">
                  {result.cleanMenus.map((menu, index) => (
                    <div key={index} className="bg-white p-5 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <h4 className="font-bold text-slate-800 flex-1">{menu.name}</h4>
                        <span className="text-xs font-black text-blue-700 bg-blue-100 px-3 py-1.5 rounded-full whitespace-nowrap">
                          {menu.calories} kcal
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {menu.description}
                      </p>
                      
                      {/* Clean Menu Materials List */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-xs font-bold text-slate-700 mb-2">{t[lang].materials}</p>
                        <ul className="space-y-2">
                          {menu.materials.map((mat, idx) => (
                            <li key={idx} className="flex justify-between text-xs items-center">
                              <span className="text-slate-600 font-medium">• {mat.ingredient}</span>
                              <span className="text-slate-500 font-semibold">{mat.amount}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-8 pb-4">
               <button 
                 onClick={clearSelection}
                 className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-2xl font-bold transition-colors"
               >
                 {t[lang].another}
               </button>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}