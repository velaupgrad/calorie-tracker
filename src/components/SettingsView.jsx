import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Upload,
  Trash2,
  Sparkles,
  Target,
  Eye,
  EyeOff,
} from 'lucide-react';
import { testGeminiConnection } from '../lib/aiAnalyzer';
import { AVAILABLE_GEMINI_MODELS, normalizeGeminiModel } from '../lib/storage';

const MACRO_PRESETS = [
  { label: 'Balanced (30/40/30)', p: 0.3, c: 0.4, f: 0.3 },
  { label: 'High Protein (40/35/25)', p: 0.4, c: 0.35, f: 0.25 },
  { label: 'Low Carb (35/20/45)', p: 0.35, c: 0.2, f: 0.45 },
];

export function SettingsView({
  settings,
  entries,
  onSaveSettings,
  onImportEntries,
  onLoadSampleData,
  onClearAllData,
}) {
  const [draft, setDraft] = useState({
    ...settings,
    geminiModel: normalizeGeminiModel(settings.geminiModel),
  });
  const [showKey, setShowKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft((prev) => ({
      ...prev,
      geminiModel: normalizeGeminiModel(prev.geminiModel),
    }));
  }, [settings.geminiModel]);

  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const applyPreset = (preset) => {
    const kcal = Math.max(800, Number(draft.calorieGoal) || 2000);
    setDraft((prev) => ({
      ...prev,
      proteinGoal: Math.round((kcal * preset.p) / 4),
      carbsGoal: Math.round((kcal * preset.c) / 4),
      fatGoal: Math.round((kcal * preset.f) / 9),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings({
      ...draft,
      calorieGoal: Math.max(500, Math.round(Number(draft.calorieGoal) || 2000)),
      proteinGoal: Math.max(10, Math.round(Number(draft.proteinGoal) || 150)),
      carbsGoal: Math.max(10, Math.round(Number(draft.carbsGoal) || 200)),
      fatGoal: Math.max(10, Math.round(Number(draft.fatGoal) || 67)),
      geminiApiKey: draft.geminiApiKey.trim(),
      geminiModel: normalizeGeminiModel(draft.geminiModel),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTestKey = async () => {
    setTestingKey(true);
    setTestResult(null);
    try {
      await testGeminiConnection(draft.geminiApiKey, draft.geminiModel);
      setTestResult({ ok: true, message: 'Connected to Gemini API successfully!' });
    } catch (err) {
      setTestResult({ ok: false, message: err.message || 'Connection failed.' });
    } finally {
      setTestingKey(false);
    }
  };

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: { ...settings, geminiApiKey: '' }, // never export secret key
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutrilens-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.entries)) {
          onImportEntries(data.entries);
          alert(`Imported ${data.entries.length} food log entries.`);
        } else {
          alert('Invalid backup file format.');
        }
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-stone-900 tracking-tight">
          Settings & Goals
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Customize your daily nutrition targets, Gemini AI key, and local data.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Daily Nutrition Goals */}
        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Daily Nutrition Targets
              </h2>
              <p className="text-xs text-stone-500">
                Used for your dashboard progress rings and weekly target tracking
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {[
              { key: 'calorieGoal', label: 'Daily Calories', unit: 'kcal' },
              { key: 'proteinGoal', label: 'Protein', unit: 'g' },
              { key: 'carbsGoal', label: 'Carbs', unit: 'g' },
              { key: 'fatGoal', label: 'Fat', unit: 'g' },
            ].map((field) => (
              <label key={field.key} className="block">
                <span className="text-xs font-semibold text-stone-600">{field.label}</span>
                <div className="relative mt-1.5">
                  <input
                    type="number"
                    min="0"
                    value={draft[field.key]}
                    onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                    className="w-full text-sm font-semibold text-stone-900 bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2.5 pr-10 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                    {field.unit}
                  </span>
                </div>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-stone-400 font-medium">Auto-fill macros:</span>
            {MACRO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gemini API Configuration */}
        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  Gemini AI Vision & Menu Parser
                </h2>
                <p className="text-xs text-stone-500">
                  Stored locally in your browser. Leave blank to use the built-in offline demo mode.
                </p>
              </div>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                draft.geminiApiKey?.trim()
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-stone-100 text-stone-500'
              }`}
            >
              {draft.geminiApiKey?.trim() ? 'Live AI Ready' : 'Demo Fallback'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={draft.geminiApiKey}
                  onChange={(e) => setDraft({ ...draft, geminiApiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                  aria-label="Toggle API key visibility"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Model
              </label>
              <select
                value={normalizeGeminiModel(draft.geminiModel)}
                onChange={(e) => setDraft({ ...draft, geminiModel: e.target.value })}
                className="w-full text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white"
              >
                {AVAILABLE_GEMINI_MODELS.map((modelId) => (
                  <option key={modelId} value={modelId}>
                    {modelId}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={testingKey || !draft.geminiApiKey?.trim()}
              onClick={handleTestKey}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 disabled:opacity-50 text-xs font-semibold text-stone-700 cursor-pointer"
            >
              {testingKey ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              )}
              Test Connection
            </button>

            {testResult && (
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  testResult.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            Save Settings
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" /> Saved to browser storage
            </span>
          )}
        </div>
      </form>

      {/* Local Data Management */}
      <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-stone-900">
            Local Data & Backup
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            All {entries.length} logged food items live privately in your browser&apos;s local storage.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>

          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import JSON
            <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </label>

          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-700 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Load Sample Week
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all logged food items? This cannot be undone.')) {
                onClearAllData();
              }
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Logs
          </button>
        </div>
      </div>
    </div>
  );
}
