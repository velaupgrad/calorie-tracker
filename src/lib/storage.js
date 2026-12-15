const ENTRIES_KEY = 'nutrilens_entries_v1';
const SETTINGS_KEY = 'nutrilens_settings_v1';

export const MEAL_CATEGORIES = [
  { id: 'breakfast', label: 'Breakfast', icon: 'sunrise', defaultHour: 8 },
  { id: 'lunch', label: 'Lunch', icon: 'sun', defaultHour: 13 },
  { id: 'dinner', label: 'Dinner', icon: 'moon', defaultHour: 19 },
  { id: 'snacks', label: 'Snacks', icon: 'apple', defaultHour: 15 },
];

export const AVAILABLE_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.5-pro',
];

export const DEFAULT_SETTINGS = {
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 200,
  fatGoal: 67,
  geminiApiKey: '',
  geminiModel: 'gemini-3.5-flash-lite',
};

export function normalizeGeminiModel(model) {
  if (model && AVAILABLE_GEMINI_MODELS.includes(model)) {
    return model;
  }
  return DEFAULT_SETTINGS.geminiModel;
}

export function toDateKey(date = new Date()) {
  const d = typeof date === 'string' ? new Date(date + 'T12:00:00') : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey, deltaDays) {
  const d = new Date(dateKey + 'T12:00:00');
  d.setDate(d.getDate() + deltaDays);
  return toDateKey(d);
}

export function formatDisplayDate(dateKey) {
  const today = toDateKey(new Date());
  const yesterday = shiftDateKey(today, -1);
  const tomorrow = shiftDateKey(today, 1);

  if (dateKey === today) return 'Today';
  if (dateKey === yesterday) return 'Yesterday';
  if (dateKey === tomorrow) return 'Tomorrow';

  const d = new Date(dateKey + 'T12:00:00');
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(dateKey) {
  const d = new Date(dateKey + 'T12:00:00');
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getLastNDays(n = 7, endDateKey = toDateKey(new Date())) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(shiftDateKey(endDateKey, -i));
  }
  return days;
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const totalDays = lastDay.getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    cells.push(toDateKey(new Date(year, monthIndex, day)));
  }
  return cells;
}

export function getDefaultMealForTime() {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 18) return 'snacks';
  return 'dinner';
}

export function loadEntries() {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch (err) {
    // If localStorage quota is exceeded due to thumbnails, strip oldest thumbnails and retry
    console.warn('Storage quota warning, pruning older image thumbnails:', err);
    const pruned = entries.map((e, idx) =>
      idx < entries.length - 10 ? { ...e, thumbnail: undefined } : e
    );
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(pruned));
    } catch {
      // ignore if still full
    }
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    merged.geminiModel = normalizeGeminiModel(merged.geminiModel);
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function sumMacros(entries) {
  return entries.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: acc.protein + (Number(item.protein) || 0),
      carbs: acc.carbs + (Number(item.carbs) || 0),
      fat: acc.fat + (Number(item.fat) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function createEntryId() {
  return `food_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateSampleWeekEntries() {
  const today = toDateKey(new Date());
  const sampleDays = [
    [
      { meal: 'breakfast', name: 'Oatmeal with Berries', serving: '1 bowl (250g)', calories: 220, protein: 8, carbs: 40, fat: 4, source: 'text' },
      { meal: 'breakfast', name: 'Oat Milk Latte', serving: '12 oz', calories: 150, protein: 4, carbs: 22, fat: 5, source: 'text' },
      { meal: 'lunch', name: 'Chicken Burrito Bowl', serving: '1 bowl', calories: 640, protein: 44, carbs: 68, fat: 21, source: 'photo' },
      { meal: 'snacks', name: 'Greek Yogurt Parfait', serving: '1 cup', calories: 210, protein: 18, carbs: 24, fat: 5, source: 'manual' },
      { meal: 'dinner', name: 'Baked Salmon Fillet', serving: '150g', calories: 312, protein: 34, carbs: 0, fat: 19, source: 'photo' },
      { meal: 'dinner', name: 'Roasted Sweet Potato', serving: '1 medium', calories: 135, protein: 3, carbs: 31, fat: 0, source: 'photo' },
      { meal: 'dinner', name: 'Steamed Broccoli', serving: '1 cup', calories: 55, protein: 4, carbs: 11, fat: 1, source: 'photo' },
    ],
    [
      { meal: 'breakfast', name: 'Scrambled Eggs (2)', serving: '2 large eggs', calories: 182, protein: 12, carbs: 2, fat: 13, source: 'text' },
      { meal: 'breakfast', name: 'Avocado Toast', serving: '1 slice', calories: 245, protein: 7, carbs: 25, fat: 14, source: 'text' },
      { meal: 'lunch', name: 'Chicken Caesar Salad', serving: '1 large bowl', calories: 470, protein: 38, carbs: 18, fat: 28, source: 'photo' },
      { meal: 'snacks', name: 'Protein Bar', serving: '1 bar', calories: 210, protein: 20, carbs: 22, fat: 7, source: 'manual' },
      { meal: 'dinner', name: 'Spaghetti Bolognese', serving: '1 plate', calories: 520, protein: 26, carbs: 64, fat: 17, source: 'text' },
      { meal: 'dinner', name: 'Side Garden Salad', serving: '1 bowl', calories: 110, protein: 3, carbs: 10, fat: 7, source: 'text' },
    ],
    [
      { meal: 'breakfast', name: 'Protein Smoothie', serving: '16 oz', calories: 290, protein: 28, carbs: 32, fat: 6, source: 'text' },
      { meal: 'lunch', name: 'Turkey Sandwich', serving: '1 sandwich', calories: 390, protein: 28, carbs: 42, fat: 11, source: 'text' },
      { meal: 'lunch', name: 'Apple', serving: '1 medium', calories: 95, protein: 1, carbs: 25, fat: 0, source: 'manual' },
      { meal: 'snacks', name: 'Roasted Almonds', serving: '1 oz', calories: 164, protein: 6, carbs: 6, fat: 14, source: 'manual' },
      { meal: 'dinner', name: 'Grilled Steak (Sirloin)', serving: '170g', calories: 340, protein: 46, carbs: 0, fat: 16, source: 'photo' },
      { meal: 'dinner', name: 'Steamed Jasmine Rice', serving: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0, source: 'photo' },
      { meal: 'dinner', name: 'Steamed Broccoli', serving: '1 cup', calories: 55, protein: 4, carbs: 11, fat: 1, source: 'photo' },
    ],
    [
      { meal: 'breakfast', name: 'Bagel with Cream Cheese', serving: '1 bagel', calories: 380, protein: 12, carbs: 56, fat: 12, source: 'text' },
      { meal: 'breakfast', name: 'Matcha Latte', serving: '12 oz', calories: 165, protein: 5, carbs: 24, fat: 5, source: 'text' },
      { meal: 'lunch', name: 'Sushi Roll (Salmon Avocado)', serving: '8 pieces', calories: 350, protein: 15, carbs: 46, fat: 12, source: 'photo' },
      { meal: 'snacks', name: 'Banana', serving: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0, source: 'manual' },
      { meal: 'dinner', name: 'Chicken Tikka Masala with Rice', serving: '1 plate', calories: 620, protein: 36, carbs: 64, fat: 24, source: 'text' },
      { meal: 'snacks', name: 'Dark Chocolate', serving: '30g', calories: 170, protein: 2, carbs: 13, fat: 12, source: 'manual' },
    ],
    [
      { meal: 'breakfast', name: 'Greek Yogurt Parfait', serving: '1 cup', calories: 210, protein: 18, carbs: 24, fat: 5, source: 'text' },
      { meal: 'lunch', name: 'Cheeseburger', serving: '1 burger', calories: 540, protein: 29, carbs: 41, fat: 29, source: 'photo' },
      { meal: 'lunch', name: 'French Fries', serving: '1 medium order', calories: 340, protein: 4, carbs: 44, fat: 16, source: 'photo' },
      { meal: 'dinner', name: 'Tofu Stir-Fry', serving: '1 bowl', calories: 320, protein: 19, carbs: 28, fat: 15, source: 'text' },
      { meal: 'dinner', name: 'Steamed Jasmine Rice', serving: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0, source: 'text' },
      { meal: 'snacks', name: 'Cottage Cheese', serving: '1/2 cup', calories: 110, protein: 14, carbs: 4, fat: 5, source: 'manual' },
    ],
    [
      { meal: 'breakfast', name: 'Pancakes with Maple Syrup', serving: '2 pancakes', calories: 350, protein: 8, carbs: 58, fat: 10, source: 'photo' },
      { meal: 'breakfast', name: 'Bacon Strips', serving: '2 strips', calories: 86, protein: 6, carbs: 0, fat: 7, source: 'photo' },
      { meal: 'lunch', name: 'Street Tacos', serving: '2 tacos', calories: 340, protein: 20, carbs: 34, fat: 14, source: 'text' },
      { meal: 'snacks', name: 'Hummus & Pita', serving: '4 tbsp + 1 pita', calories: 270, protein: 9, carbs: 40, fat: 9, source: 'manual' },
      { meal: 'dinner', name: 'Grilled Chicken Breast', serving: '150g', calories: 248, protein: 46, carbs: 0, fat: 5, source: 'text' },
      { meal: 'dinner', name: 'Cooked Quinoa', serving: '1 cup', calories: 222, protein: 8, carbs: 39, fat: 4, source: 'text' },
    ],
  ];

  const generated = [];
  sampleDays.forEach((items, dayOffset) => {
    const dateKey = shiftDateKey(today, -dayOffset);
    items.forEach((item, idx) => {
      generated.push({
        id: `sample_${dateKey}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        date: dateKey,
        createdAt: Date.now() - dayOffset * 86400000 - idx * 1000,
        ...item,
      });
    });
  });

  return generated;
}
