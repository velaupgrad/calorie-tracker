# NutriLens — AI Calorie & Macro Tracker

A modern calorie and macronutrient tracker built with **React**, **Vite**, and **Tailwind CSS** that logs daily food intake from **uploaded meal photos**, **text / pasted restaurant menus**, or **quick search**.

## Features

- **Photo Upload & Vision Analysis**: Upload or snap a meal photo to detect dishes, portions, calories, and macros (Protein, Carbs, Fat), with an editable review step before logging.
- **Text & Menu Parser**: Type natural meal descriptions or paste restaurant menus (even with prices/bullets) to parse multiple items at once.
- **Gemini AI + Offline Demo Fallback**: Works immediately out of the box with a built-in food database; add a Gemini API key in **Settings** (`gemini-3.5-flash-lite`, `gemini-3.5-flash`, or `gemini-3.5-pro`) for live AI photo and menu recognition.
- **Daily Goals & Meal Categories**: Animated calorie budget ring, macro progress bars, and meal sections (Breakfast, Lunch, Dinner, Snacks).
- **History & Weekly Trends**: 7-day / 14-day calorie bar chart with goal line, macro split breakdown, and an interactive monthly calendar.
- **Private Local Storage**: All logs and settings stay in your browser with JSON export/import backup.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/` in your browser.
