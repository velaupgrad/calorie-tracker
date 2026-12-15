import React, { useState, useRef } from 'react';
import {
  X,
  Camera,
  FileText,
  Search,
  Upload,
  Sparkles,
  Loader2,
  Check,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { MEAL_CATEGORIES, createEntryId } from '../lib/storage';
import {
  analyzeFoodPhoto,
  analyzeFoodText,
  compressImageToDataUrl,
} from '../lib/aiAnalyzer';
import { searchFoodDatabase } from '../lib/foodDatabase';

const EXAMPLE_MENUS = [
  {
    label: 'Breakfast',
    text: '2 scrambled eggs, 1 slice avocado toast, and a large oat milk latte',
  },
  {
    label: 'Restaurant Menu',
    text: '• Grilled Chicken Caesar Salad - $14.50\n• Side French Fries - $5.00\n• Sparkling Water - $3.00',
  },
  {
    label: 'Dinner Plate',
    text: 'Baked salmon fillet, 1 cup jasmine rice, and steamed broccoli',
  },
];

export function LogFoodModal({
  isOpen,
  initialTab = 'photo',
  initialMeal = 'lunch',
  selectedDate,
  settings,
  onClose,
  onAddEntries,
  onOpenSettings,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [meal, setMeal] = useState(initialMeal);

  // Photo state
  const [photoData, setPhotoData] = useState(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Text/Menu state
  const [menuText, setMenuText] = useState('');

  // Analysis state (shared between photo & text)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  // Quick search / manual state
  const [searchQuery, setSearchQuery] = useState('');
  const [manualForm, setManualForm] = useState({
    name: '',
    serving: '1 serving',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  if (!isOpen) return null;

  const hasGeminiKey = Boolean(settings?.geminiApiKey?.trim());

  const handleFileSelect = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAnalysisError('Please upload a valid image file (JPG, PNG, WebP, etc.).');
      return;
    }
    setAnalysisError('');
    setAnalysisResult(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoData({
        ...compressed,
        fileName: file.name,
      });
    } catch (err) {
      setAnalysisError(err.message || 'Could not process image.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const runPhotoAnalysis = async () => {
    if (!photoData) return;
    setIsAnalyzing(true);
    setAnalysisError('');
    try {
      const res = await analyzeFoodPhoto(
        {
          base64: photoData.base64,
          mimeType: photoData.mimeType,
          fileName: photoData.fileName,
          caption: photoCaption,
        },
        settings
      );
      setAnalysisResult(res);
    } catch (err) {
      setAnalysisError(err.message || 'Failed to analyze photo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runTextAnalysis = async () => {
    if (!menuText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisError('');
    try {
      const res = await analyzeFoodText(menuText, settings);
      setAnalysisResult(res);
    } catch (err) {
      setAnalysisError(err.message || 'Failed to analyze text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateDetectedItem = (tempId, field, value) => {
    setAnalysisResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.tempId === tempId ? { ...item, [field]: value } : item
        ),
      };
    });
  };

  const removeDetectedItem = (tempId) => {
    setAnalysisResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.filter((item) => item.tempId !== tempId),
      };
    });
  };

  const handleConfirmAnalyzed = () => {
    if (!analysisResult) return;
    const selectedItems = analysisResult.items.filter((i) => i.selected && i.name.trim());
    if (selectedItems.length === 0) return;

    const newEntries = selectedItems.map((item) => ({
      id: createEntryId(),
      date: selectedDate,
      meal,
      name: item.name.trim(),
      serving: item.serving.trim() || '1 serving',
      calories: Math.max(0, Math.round(Number(item.calories) || 0)),
      protein: Math.max(0, Math.round((Number(item.protein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(item.carbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(item.fat) || 0) * 10) / 10),
      source: activeTab === 'photo' ? 'photo' : 'text',
      thumbnail: activeTab === 'photo' ? photoData?.thumbnail : undefined,
      createdAt: Date.now(),
    }));

    onAddEntries(newEntries);
    onClose();
  };

  const handleQuickAddDatabaseItem = (food) => {
    onAddEntries([
      {
        id: createEntryId(),
        date: selectedDate,
        meal,
        name: food.name,
        serving: food.serving,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        source: 'manual',
        createdAt: Date.now(),
      },
    ]);
    onClose();
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualForm.name.trim()) return;
    onAddEntries([
      {
        id: createEntryId(),
        date: selectedDate,
        meal,
        name: manualForm.name.trim(),
        serving: manualForm.serving.trim() || '1 serving',
        calories: Math.max(0, Math.round(Number(manualForm.calories) || 0)),
        protein: Math.max(0, Math.round((Number(manualForm.protein) || 0) * 10) / 10),
        carbs: Math.max(0, Math.round((Number(manualForm.carbs) || 0) * 10) / 10),
        fat: Math.max(0, Math.round((Number(manualForm.fat) || 0) * 10) / 10),
        source: 'manual',
        createdAt: Date.now(),
      },
    ]);
    onClose();
  };

  const selectedCount = analysisResult
    ? analysisResult.items.filter((i) => i.selected).length
    : 0;
  const selectedCalories = analysisResult
    ? analysisResult.items
        .filter((i) => i.selected)
        .reduce((sum, i) => sum + (Number(i.calories) || 0), 0)
    : 0;

  const searchResults = searchFoodDatabase(searchQuery);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-[#E8E5DF] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">Log Food Intake</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  hasGeminiKey
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {hasGeminiKey ? 'Gemini AI Active' : 'Offline Demo Mode'}
              </span>
              {!hasGeminiKey && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="text-[11px] text-stone-500 hover:text-emerald-700 underline underline-offset-2 cursor-pointer"
                >
                  Add Gemini API key
                </button>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meal Category Picker + Mode Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-stone-100 space-y-3 bg-[#FAF9F6]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Meal Category
            </span>
            <div className="flex items-center gap-1.5">
              {MEAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMeal(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    meal === cat.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-stone-200/60 p-1 rounded-xl">
            {[
              { id: 'photo', label: 'Photo Upload', icon: Camera },
              { id: 'text', label: 'Text / Menu', icon: FileText },
              { id: 'manual', label: 'Search / Manual', icon: Search },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setAnalysisError('');
                    setAnalysisResult(null);
                  }}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {analysisError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}

          {/* TAB 1: PHOTO UPLOAD */}
          {activeTab === 'photo' && (
            <div className="space-y-4">
              {!photoData ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50/60'
                      : 'border-stone-300 hover:border-emerald-400 hover:bg-stone-50/80'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="font-display text-sm font-bold text-stone-900">
                    Drop a food photo here or click to upload
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Supports JPG, PNG, WebP · Works with camera on mobile
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 max-h-56 flex items-center justify-center">
                    <img
                      src={photoData.dataUrl}
                      alt="Uploaded food"
                      className="max-h-56 w-auto object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoData(null);
                        setAnalysisResult(null);
                      }}
                      className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-stone-900/75 text-white text-xs font-medium hover:bg-stone-900 cursor-pointer"
                    >
                      Change Photo
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Optional note / portion hint
                    </label>
                    <input
                      type="text"
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder="e.g. Grilled chicken salad with vinaigrette on the side"
                      className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white"
                    />
                  </div>

                  {!analysisResult && (
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={runPhotoAnalysis}
                      className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing photo...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Analyze Photo Calories
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TEXT / MENU INPUT */}
          {activeTab === 'text' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Describe what you ate or paste a restaurant menu
                </label>
                <textarea
                  rows={4}
                  value={menuText}
                  onChange={(e) => setMenuText(e.target.value)}
                  placeholder="Example: 2 scrambled eggs, 2 slices sourdough toast with butter, and an oat milk latte&#10;Or paste menu items with prices!"
                  className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-stone-400 mr-1">Try an example:</span>
                {EXAMPLE_MENUS.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setMenuText(ex.text);
                      setAnalysisResult(null);
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-600 hover:text-emerald-700 transition-colors cursor-pointer"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={isAnalyzing || !menuText.trim()}
                onClick={runTextAnalysis}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Parsing menu & estimating macros...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze Menu / Text
                  </>
                )}
              </button>
            </div>
          )}

          {/* SHARED ANALYSIS REVIEW LIST */}
          {(activeTab === 'photo' || activeTab === 'text') && analysisResult && (
            <div className="space-y-3 pt-2 border-t border-stone-100">
              {analysisResult.warning && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {analysisResult.warning}
                </div>
              )}

              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-stone-900">
                  Detected Items ({analysisResult.items.length})
                </h3>
                <span className="text-xs text-stone-500">Review or edit values before logging</span>
              </div>

              {analysisResult.notes && (
                <p className="text-xs text-stone-500 bg-[#FAF9F6] border border-stone-200/80 rounded-xl px-3 py-2">
                  {analysisResult.notes}
                </p>
              )}

              <div className="space-y-2.5">
                {analysisResult.items.map((item) => (
                  <div
                    key={item.tempId}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      item.selected
                        ? 'bg-white border-stone-200'
                        : 'bg-stone-50 border-stone-100 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={(e) =>
                          updateDetectedItem(item.tempId, 'selected', e.target.checked)
                        }
                        className="mt-1 h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                      />
                      <div className="flex-1 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateDetectedItem(item.tempId, 'name', e.target.value)
                            }
                            className="text-sm font-semibold text-stone-900 bg-[#FAF9F6] border border-stone-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                          />
                          <input
                            type="text"
                            value={item.serving}
                            onChange={(e) =>
                              updateDetectedItem(item.tempId, 'serving', e.target.value)
                            }
                            className="text-xs text-stone-600 bg-[#FAF9F6] border border-stone-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                          />
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { field: 'calories', label: 'kcal' },
                            { field: 'protein', label: 'Protein (g)' },
                            { field: 'carbs', label: 'Carbs (g)' },
                            { field: 'fat', label: 'Fat (g)' },
                          ].map((f) => (
                            <label key={f.field} className="block">
                              <span className="text-[10px] font-medium text-stone-400 uppercase">
                                {f.label}
                              </span>
                              <input
                                type="number"
                                min="0"
                                step={f.field === 'calories' ? '1' : '0.1'}
                                value={item[f.field]}
                                onChange={(e) =>
                                  updateDetectedItem(item.tempId, f.field, e.target.value)
                                }
                                className="w-full text-xs font-semibold text-stone-800 bg-[#FAF9F6] border border-stone-200 rounded-lg px-2 py-1 mt-0.5 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeDetectedItem(item.tempId)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: QUICK SEARCH & MANUAL */}
          {activeTab === 'manual' && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-stone-700">
                  Quick Add from Built-in Food Database
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chicken, avocado toast, latte, salmon..."
                    className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl pl-10 pr-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white"
                  />
                </div>

                <div className="max-h-48 overflow-y-auto border border-stone-200 rounded-xl divide-y divide-stone-100">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-stone-400">
                      No matching foods. Add it manually below!
                    </div>
                  ) : (
                    searchResults.map((food) => (
                      <button
                        key={food.name}
                        type="button"
                        onClick={() => handleQuickAddDatabaseItem(food)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-emerald-50/60 transition-colors text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-stone-900">{food.name}</div>
                          <div className="text-xs text-stone-500">
                            {food.serving} · P {food.protein}g · C {food.carbs}g · F {food.fat}g
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-bold text-stone-800 tabular-nums">
                            {food.calories} kcal
                          </span>
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={handleManualSubmit}
                className="space-y-3 pt-4 border-t border-stone-100"
              >
                <h3 className="font-display text-sm font-bold text-stone-900">
                  Or Add Custom Food Manually
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={manualForm.name}
                    onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                    placeholder="Food name (e.g. Homemade Granola)"
                    className="text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                  <input
                    type="text"
                    value={manualForm.serving}
                    onChange={(e) => setManualForm({ ...manualForm, serving: e.target.value })}
                    placeholder="Serving (e.g. 1 cup)"
                    className="text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { key: 'calories', label: 'Calories *', required: true },
                    { key: 'protein', label: 'Protein (g)' },
                    { key: 'carbs', label: 'Carbs (g)' },
                    { key: 'fat', label: 'Fat (g)' },
                  ].map((field) => (
                    <label key={field.key} className="block">
                      <span className="text-[11px] font-medium text-stone-500">
                        {field.label}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step={field.key === 'calories' ? '1' : '0.1'}
                        required={field.required}
                        value={manualForm[field.key]}
                        onChange={(e) =>
                          setManualForm({ ...manualForm, [field.key]: e.target.value })
                        }
                        placeholder="0"
                        className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2 mt-1 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Add Custom Food
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer confirm bar for analyzed items */}
        {(activeTab === 'photo' || activeTab === 'text') && analysisResult && (
          <div className="px-6 py-4 border-t border-stone-100 bg-[#FAF9F6] flex items-center justify-between gap-4">
            <div className="text-xs text-stone-600 tabular-nums">
              <strong className="text-stone-900 font-bold">{selectedCount}</strong>{' '}
              {selectedCount === 1 ? 'item' : 'items'} selected ·{' '}
              <strong className="text-emerald-700 font-bold">
                {Math.round(selectedCalories)} kcal
              </strong>
            </div>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={handleConfirmAnalyzed}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Log to {MEAL_CATEGORIES.find((m) => m.id === meal)?.label}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
