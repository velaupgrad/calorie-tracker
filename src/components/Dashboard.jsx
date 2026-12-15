import React, { useState } from 'react';
import {
  Camera,
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Sunrise,
  Sun,
  Moon,
  Apple,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { CalorieRing, MacroBar } from './CalorieRing';
import {
  MEAL_CATEGORIES,
  formatDisplayDate,
  formatFullDate,
  shiftDateKey,
  sumMacros,
  toDateKey,
} from '../lib/storage';

const MEAL_ICONS = {
  sunrise: Sunrise,
  sun: Sun,
  moon: Moon,
  apple: Apple,
};

export function Dashboard({
  selectedDate,
  onSelectDate,
  entries,
  settings,
  onOpenLogModal,
  onUpdateEntry,
  onDeleteEntry,
  onLoadSampleData,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const dayEntries = entries.filter((e) => e.date === selectedDate);
  const totals = sumMacros(dayEntries);
  const isToday = selectedDate === toDateKey(new Date());

  const startEditing = (entry) => {
    setEditingId(entry.id);
    setEditDraft({
      name: entry.name,
      serving: entry.serving,
      calories: entry.calories,
      protein: entry.protein,
      carbs: entry.carbs,
      fat: entry.fat,
    });
  };

  const saveEdit = (id) => {
    if (!editDraft || !editDraft.name.trim()) return;
    onUpdateEntry(id, {
      name: editDraft.name.trim(),
      serving: editDraft.serving.trim() || '1 serving',
      calories: Math.max(0, Math.round(Number(editDraft.calories) || 0)),
      protein: Math.max(0, Math.round((Number(editDraft.protein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(editDraft.carbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(editDraft.fat) || 0) * 10) / 10),
    });
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <div className="space-y-6">
      {/* Date switcher bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-stone-900 tracking-tight">
              {formatDisplayDate(selectedDate)}
            </h1>
            {!isToday && (
              <button
                onClick={() => onSelectDate(toDateKey(new Date()))}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                Jump to Today
              </button>
            )}
          </div>
          <p className="text-sm text-stone-500 mt-0.5">{formatFullDate(selectedDate)}</p>
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-[#E8E5DF] rounded-xl p-1 self-start sm:self-auto shadow-xs">
          <button
            onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
            className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && onSelectDate(e.target.value)}
            className="text-sm font-medium text-stone-700 bg-transparent px-2 py-1 focus:outline-none cursor-pointer"
          />
          <button
            onClick={() => onSelectDate(shiftDateKey(selectedDate, 1))}
            className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="shrink-0">
              <CalorieRing consumed={totals.calories} goal={settings.calorieGoal} />
            </div>

            <div className="flex-1 w-full space-y-5">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-stone-900">
                    Daily Nutrition Budget
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {dayEntries.length} {dayEntries.length === 1 ? 'item' : 'items'} logged
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-stone-100 text-stone-600 tabular-nums">
                  {Math.round((totals.calories / Math.max(1, settings.calorieGoal)) * 100)}% of goal
                </span>
              </div>

              <div className="space-y-4">
                <MacroBar
                  label="Protein"
                  value={totals.protein}
                  goal={settings.proteinGoal}
                  colorClass="bg-blue-500"
                  dotClass="bg-blue-500"
                />
                <MacroBar
                  label="Carbs"
                  value={totals.carbs}
                  goal={settings.carbsGoal}
                  colorClass="bg-amber-500"
                  dotClass="bg-amber-500"
                />
                <MacroBar
                  label="Fat"
                  value={totals.fat}
                  goal={settings.fatGoal}
                  colorClass="bg-rose-400"
                  dotClass="bg-rose-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Log Action Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E5DF] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-stone-900">Log Food Intake</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Snap a meal photo or paste a restaurant menu
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onOpenLogModal('photo')}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs cursor-pointer group text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">Upload Food Photo</div>
                <div className="text-xs text-emerald-100 truncate">
                  AI detects dishes & portions
                </div>
              </div>
            </button>

            <button
              onClick={() => onOpenLogModal('text')}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F8F7F4] hover:bg-stone-100 border border-[#E8E5DF] text-stone-900 transition-colors cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">Text or Menu Input</div>
                <div className="text-xs text-stone-500 truncate">
                  Type a meal or paste menu lines
                </div>
              </div>
            </button>

            <button
              onClick={() => onOpenLogModal('manual')}
              className="w-full flex items-center gap-3.5 p-3 rounded-xl hover:bg-stone-50 border border-dashed border-stone-300 text-stone-700 transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-600 flex items-center justify-center shrink-0">
                <Search className="w-4 h-4" />
              </div>
              <div className="text-sm font-medium">Quick Search / Manual Entry</div>
            </button>
          </div>
        </div>
      </div>

      {/* Empty state helper when user has zero entries across the whole app */}
      {entries.length === 0 && (
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                Want to explore with sample meals & 6 days of history?
              </p>
              <p className="text-xs text-emerald-800/80">
                Load a realistic sample dataset to see progress rings, meal logs, and weekly trend charts in action.
              </p>
            </div>
          </div>
          <button
            onClick={onLoadSampleData}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            Load Sample Week
          </button>
        </div>
      )}

      {/* Meal Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {MEAL_CATEGORIES.map((category) => {
          const MealIcon = MEAL_ICONS[category.icon] || Sun;
          const mealItems = dayEntries.filter((e) => e.meal === category.id);
          const mealTotals = sumMacros(mealItems);

          return (
            <div
              key={category.id}
              className="bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex flex-col overflow-hidden"
            >
              {/* Meal Header */}
              <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] flex items-center justify-center text-stone-700">
                    <MealIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-stone-900">
                      {category.label}
                    </h3>
                    <div className="text-xs text-stone-500 tabular-nums">
                      {mealItems.length > 0 ? (
                        <span>
                          <strong className="text-stone-700 font-semibold">
                            {Math.round(mealTotals.calories)} kcal
                          </strong>{' '}
                          · P {Math.round(mealTotals.protein)}g · C {Math.round(mealTotals.carbs)}g · F{' '}
                          {Math.round(mealTotals.fat)}g
                        </span>
                      ) : (
                        <span>No items logged</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenLogModal('text', category.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {/* Meal Items */}
              <div className="divide-y divide-stone-100 flex-1">
                {mealItems.length === 0 ? (
                  <div className="px-5 py-7 text-center">
                    <p className="text-xs text-stone-400">
                      Nothing logged for {category.label.toLowerCase()} yet.
                    </p>
                  </div>
                ) : (
                  mealItems.map((item) => {
                    const isEditing = editingId === item.id;

                    if (isEditing && editDraft) {
                      return (
                        <div key={item.id} className="p-4 bg-stone-50/80 space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, name: e.target.value })
                              }
                              className="col-span-2 sm:col-span-1 text-sm bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                              placeholder="Food name"
                            />
                            <input
                              type="text"
                              value={editDraft.serving}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, serving: e.target.value })
                              }
                              className="col-span-2 sm:col-span-1 text-sm bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                              placeholder="Serving"
                            />
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              { key: 'calories', label: 'kcal' },
                              { key: 'protein', label: 'Prot (g)' },
                              { key: 'carbs', label: 'Carbs (g)' },
                              { key: 'fat', label: 'Fat (g)' },
                            ].map((field) => (
                              <label key={field.key} className="block">
                                <span className="text-[10px] font-medium text-stone-500 uppercase">
                                  {field.label}
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step={field.key === 'calories' ? '1' : '0.1'}
                                  value={editDraft[field.key]}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      [field.key]: e.target.value,
                                    })
                                  }
                                  className="w-full text-xs bg-white border border-stone-200 rounded-lg px-2 py-1.5 mt-0.5 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                                />
                              </label>
                            ))}
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditDraft(null);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Cancel
                            </button>
                            <button
                              onClick={() => saveEdit(item.id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> Save
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-stone-50/70 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover border border-stone-200 shrink-0"
                            />
                          ) : item.source === 'photo' ? (
                            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                              <ImageIcon className="w-4 h-4" />
                            </div>
                          ) : null}

                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-stone-900 truncate">
                              {item.name}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500 mt-0.5">
                              <span>{item.serving}</span>
                              <span className="text-stone-300">•</span>
                              <span className="tabular-nums text-[11px]">
                                <span className="text-blue-600 font-medium">
                                  P {Math.round(item.protein)}g
                                </span>{' '}
                                <span className="text-amber-600 font-medium">
                                  C {Math.round(item.carbs)}g
                                </span>{' '}
                                <span className="text-rose-500 font-medium">
                                  F {Math.round(item.fat)}g
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right tabular-nums">
                            <span className="text-sm font-bold text-stone-900">
                              {Math.round(item.calories)}
                            </span>
                            <span className="text-[11px] text-stone-400 ml-0.5">kcal</span>
                          </div>

                          <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => startEditing(item)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                              aria-label="Edit item"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteEntry(item.id)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              aria-label="Delete item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
