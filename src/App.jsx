import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Settings,
  Plus,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { LogFoodModal } from './components/LogFoodModal';
import {
  generateSampleWeekEntries,
  getDefaultMealForTime,
  loadEntries,
  loadSettings,
  saveEntries,
  saveSettings,
  toDateKey,
} from './lib/storage';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [entries, setEntries] = useState(() => loadEntries());
  const [settings, setSettings] = useState(() => loadSettings());

  const [logModal, setLogModal] = useState({
    open: false,
    tab: 'photo',
    meal: getDefaultMealForTime(),
  });

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Sync entries and goals to local data/nutrilens-data.json for the scheduled email automation
  useEffect(() => {
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries, settings }),
    }).catch(() => {
      // Ignore when running outside Vite dev server (e.g. static build)
    });
  }, [entries, settings]);

  const handleOpenLogModal = (tab = 'photo', meal = getDefaultMealForTime()) => {
    setLogModal({ open: true, tab, meal });
  };

  const handleAddEntries = (newItems) => {
    setEntries((prev) => [...prev, ...newItems]);
  };

  const handleUpdateEntry = (id, updates) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteEntry = (id) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSampleData = () => {
    const sample = generateSampleWeekEntries();
    setEntries((prev) => [...prev, ...sample]);
    setSelectedDate(toDateKey(new Date()));
  };

  const handleJumpToDate = (dateKey) => {
    setSelectedDate(dateKey);
    setActiveView('dashboard');
  };

  const hasGeminiKey = Boolean(settings?.geminiApiKey?.trim());

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'history', label: 'History & Trends', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/90 backdrop-blur-md border-b border-[#E8E5DF]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-display font-extrabold text-base tracking-tight text-stone-900 leading-none">
                NutriLens
              </div>
              <div className="text-[11px] text-stone-400 font-medium mt-0.5 hidden lg:block whitespace-nowrap">
                Photo & Menu Calorie Tracker
              </div>
            </div>
          </button>

          {/* Center Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-white border border-[#E8E5DF] p-1 rounded-xl shadow-xs shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveView('settings')}
              title={
                hasGeminiKey
                  ? 'Gemini AI connected'
                  : 'Offline Demo Mode — click to add Gemini API key'
              }
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                hasGeminiKey
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              {hasGeminiKey ? 'Gemini AI' : 'Demo Mode'}
            </button>

            <button
              onClick={() => handleOpenLogModal('photo')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Log Food</span>
            </button>
          </div>
        </div>

        {/* Mobile Bottom-of-Header Nav */}
        <div className="md:hidden border-t border-[#E8E5DF] bg-white px-4 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  active ? 'bg-stone-900 text-white' : 'text-stone-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'dashboard' && (
          <Dashboard
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            entries={entries}
            settings={settings}
            onOpenLogModal={handleOpenLogModal}
            onUpdateEntry={handleUpdateEntry}
            onDeleteEntry={handleDeleteEntry}
            onLoadSampleData={handleLoadSampleData}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            entries={entries}
            settings={settings}
            selectedDate={selectedDate}
            onJumpToDate={handleJumpToDate}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            entries={entries}
            onSaveSettings={setSettings}
            onImportEntries={(imported) => setEntries(imported)}
            onLoadSampleData={handleLoadSampleData}
            onClearAllData={() => setEntries([])}
          />
        )}
      </main>

      {/* Unified Add Food Modal */}
      {logModal.open && (
        <LogFoodModal
          isOpen={logModal.open}
          initialTab={logModal.tab}
          initialMeal={logModal.meal}
          selectedDate={selectedDate}
          settings={settings}
          onClose={() => setLogModal((prev) => ({ ...prev, open: false }))}
          onAddEntries={handleAddEntries}
          onOpenSettings={() => setActiveView('settings')}
        />
      )}
    </div>
  );
}
