import { FOOD_DATABASE } from './foodDatabase';
import { normalizeGeminiModel } from './storage';

const SYSTEM_JSON_PROMPT = `You are an expert registered dietitian and food nutrition analyzer.
Return ONLY valid JSON matching this exact schema:
{
  "items": [
    {
      "name": "string (clear food item name)",
      "serving": "string (estimated portion size, e.g. '1 bowl (300g)' or '2 slices')",
      "calories": number (integer kcal),
      "protein": number (grams, 1 decimal max),
      "carbs": number (grams, 1 decimal max),
      "fat": number (grams, 1 decimal max),
      "confidence": "high" | "medium" | "low"
    }
  ],
  "notes": "string (short 1-sentence helpful summary of your estimate)"
}
Break compound meals into individual recognizable food items when reasonable, and estimate realistic restaurant or home-cooked portions.`;

export async function compressImageToDataUrl(file, maxDimension = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);

        // Also generate a tiny thumbnail for localStorage display
        const thumbMax = 160;
        let tw = width;
        let th = height;
        if (tw > thumbMax || th > thumbMax) {
          if (tw >= th) {
            th = Math.round((th * thumbMax) / tw);
            tw = thumbMax;
          } else {
            tw = Math.round((tw * thumbMax) / th);
            th = thumbMax;
          }
        }
        const tCanvas = document.createElement('canvas');
        tCanvas.width = tw;
        tCanvas.height = th;
        tCanvas.getContext('2d').drawImage(img, 0, 0, tw, th);
        const thumbnail = tCanvas.toDataURL('image/jpeg', 0.65);

        resolve({
          dataUrl,
          base64: dataUrl.split(',')[1],
          mimeType: 'image/jpeg',
          thumbnail,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function normalizeParsedResult(parsed, mode) {
  const rawItems = Array.isArray(parsed?.items) ? parsed.items : [];
  const items = rawItems
    .filter((item) => item && item.name)
    .map((item, idx) => ({
      tempId: `tmp_${Date.now()}_${idx}`,
      selected: true,
      name: String(item.name).trim(),
      serving: String(item.serving || '1 serving').trim(),
      calories: Math.max(0, Math.round(Number(item.calories) || 0)),
      protein: Math.max(0, Math.round((Number(item.protein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(item.carbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(item.fat) || 0) * 10) / 10),
      confidence: item.confidence || 'medium',
    }));

  return {
    items,
    notes: parsed?.notes || '',
    mode,
  };
}

async function callGeminiApi({ apiKey, model, parts }) {
  const safeModel = normalizeGeminiModel(model);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    safeModel
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    let message = `Gemini API error (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) message = errJson.error.message;
    } catch {
      // keep generic error
    }
    throw new Error(message);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  // Strip optional markdown code fences if present
  const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function testGeminiConnection(apiKey, model = 'gemini-3.5-flash-lite') {
  if (!apiKey?.trim()) {
    throw new Error('Please enter a Gemini API key first.');
  }
  const parsed = await callGeminiApi({
    apiKey,
    model,
    parts: [{ text: 'Return {"ok": true, "message": "Connected"} as JSON.' }],
  });
  return Boolean(parsed);
}

// ---------- OFFLINE DEMO PARSERS ----------

const NUMBER_WORDS = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  half: 0.5,
  quarter: 0.25,
  double: 2,
  triple: 3,
};

function parseQuantityMultiplier(segment) {
  let mult = 1;
  let cleaned = segment.trim();

  // Check leading numeric quantity (e.g. "2 scrambled eggs", "1.5 cups rice", "1/2 avocado")
  const fracMatch = cleaned.match(/^(\d+)\s*\/\s*(\d+)\s+/i);
  if (fracMatch) {
    mult = Number(fracMatch[1]) / Number(fracMatch[2]);
    cleaned = cleaned.slice(fracMatch[0].length);
  } else {
    const numMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*(?:x\s*)?/i);
    if (numMatch) {
      const val = parseFloat(numMatch[1]);
      // Avoid treating gram counts like "200g" as 200 servings
      const rest = cleaned.slice(numMatch[0].length);
      if (/^(g|grams|ml|oz)\b/i.test(rest)) {
        const unit = rest.match(/^(g|grams|ml|oz)\b/i)[1].toLowerCase();
        if (unit === 'oz') mult = Math.max(0.25, val / 5);
        else mult = Math.max(0.25, val / 150);
        cleaned = rest.replace(/^(g|grams|ml|oz)\s*(of\s+)?/i, '');
      } else if (val > 0 && val <= 12) {
        mult = val;
        cleaned = rest;
      }
    } else {
      const wordMatch = cleaned.match(/^(a|an|one|two|three|four|five|six|half|quarter|double|triple)\s+/i);
      if (wordMatch) {
        mult = NUMBER_WORDS[wordMatch[1].toLowerCase()] || 1;
        cleaned = cleaned.slice(wordMatch[0].length);
      }
    }
  }

  // Size modifiers
  if (/\b(large|big|jumbo|venti)\b/i.test(cleaned)) mult *= 1.3;
  else if (/\b(small|mini|petite|short)\b/i.test(cleaned)) mult *= 0.75;

  return { mult: Math.round(mult * 100) / 100, cleaned: cleaned.trim() };
}

function findBestFoodMatch(text) {
  const lower = text.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const food of FOOD_DATABASE) {
    const candidates = [food.name.toLowerCase(), ...food.aliases.map((a) => a.toLowerCase())];
    for (const cand of candidates) {
      if (lower === cand) {
        return { food, score: 100 };
      }
      if (lower.includes(cand) && cand.length >= 3) {
        const score = 60 + cand.length;
        if (score > bestScore) {
          bestScore = score;
          best = food;
        }
      } else if (cand.includes(lower) && lower.length >= 4) {
        const score = 40 + lower.length;
        if (score > bestScore) {
          bestScore = score;
          best = food;
        }
      }
    }
  }

  return best ? { food: best, score: bestScore } : null;
}

export function analyzeTextOffline(inputText) {
  // Split menu lines, bullet points, commas, "and", "+"
  const rawSegments = inputText
    .replace(/[$€£]\s*\d+(?:\.\d{2})?/g, '') // strip menu prices
    .replace(/[•·*\-–—]+/g, '\n')
    .split(/\n|,|\+|;|\band\b|\bwith\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  const items = [];

  for (const raw of rawSegments) {
    const { mult, cleaned } = parseQuantityMultiplier(raw);
    if (cleaned.length < 2) continue;

    const match = findBestFoodMatch(cleaned);
    if (match) {
      const f = match.food;
      items.push({
        name: f.name,
        serving: mult !== 1 ? `${mult} × ${f.serving}` : f.serving,
        calories: Math.round(f.calories * mult),
        protein: Math.round(f.protein * mult * 10) / 10,
        carbs: Math.round(f.carbs * mult * 10) / 10,
        fat: Math.round(f.fat * mult * 10) / 10,
        confidence: match.score >= 70 ? 'high' : 'medium',
      });
    } else {
      // Reasonable generic estimate so menu items still appear and can be tweaked
      const title = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      const baseCal = 260;
      items.push({
        name: title,
        serving: mult !== 1 ? `${mult} servings` : '1 serving',
        calories: Math.round(baseCal * mult),
        protein: Math.round(12 * mult),
        carbs: Math.round(30 * mult),
        fat: Math.round(10 * mult),
        confidence: 'low',
      });
    }
  }

  return normalizeParsedResult(
    {
      items,
      notes:
        items.length > 0
          ? 'Estimated using built-in offline food database. Add a Gemini API key in Settings for live AI menu & portion analysis.'
          : 'No recognizable food items found. Try listing dishes separated by commas or new lines.',
    },
    'demo'
  );
}

const DEMO_PHOTO_PRESETS = [
  {
    keywords: ['breakfast', 'egg', 'toast', 'oat', 'pancake', 'morning', 'coffee'],
    items: [
      { name: 'Scrambled Eggs', serving: '2 large eggs', calories: 182, protein: 12.2, carbs: 2, fat: 13.4, confidence: 'medium' },
      { name: 'Avocado Toast', serving: '1 slice sourdough', calories: 245, protein: 6.5, carbs: 25, fat: 14, confidence: 'medium' },
      { name: 'Oat Milk Latte', serving: '12 oz cup', calories: 150, protein: 4, carbs: 22, fat: 5, confidence: 'medium' },
    ],
  },
  {
    keywords: ['salad', 'bowl', 'green', 'healthy', 'poke', 'veggie'],
    items: [
      { name: 'Grilled Chicken Breast', serving: '150g sliced', calories: 248, protein: 46, carbs: 0, fat: 5.4, confidence: 'medium' },
      { name: 'Side Garden Salad', serving: '2 cups mixed greens', calories: 110, protein: 3, carbs: 10, fat: 7, confidence: 'medium' },
      { name: 'Avocado', serving: '1/2 medium', calories: 120, protein: 1.5, carbs: 6, fat: 11, confidence: 'medium' },
    ],
  },
  {
    keywords: ['pizza', 'pasta', 'burger', 'fries', 'taco', 'sushi', 'dinner'],
    items: [
      { name: 'Margherita Pizza', serving: '2 slices', calories: 540, protein: 22, carbs: 68, fat: 20, confidence: 'medium' },
      { name: 'Side Garden Salad', serving: '1 bowl', calories: 110, protein: 3, carbs: 10, fat: 7, confidence: 'medium' },
    ],
  },
];

export async function analyzePhotoOffline(fileName = '', caption = '') {
  // Brief realistic delay so the scanning UI feels smooth
  await new Promise((r) => setTimeout(r, 650));

  // If the user typed a caption/hint alongside the photo, parse that first!
  if (caption && caption.trim().length > 2) {
    const fromCaption = analyzeTextOffline(caption);
    if (fromCaption.items.length > 0) {
      return {
        ...fromCaption,
        notes: 'Demo mode used your meal caption to estimate calories. Add a Gemini API key in Settings for live visual photo recognition.',
      };
    }
  }

  const lowerName = (fileName || '').toLowerCase();
  const matchedPreset = DEMO_PHOTO_PRESETS.find((p) =>
    p.keywords.some((k) => lowerName.includes(k))
  );

  const chosen = matchedPreset || {
    items: [
      { name: 'Grilled Chicken Breast', serving: '150g (5.3 oz)', calories: 248, protein: 46, carbs: 0, fat: 5.4, confidence: 'medium' },
      { name: 'Steamed Jasmine Rice', serving: '1 cup cooked', calories: 205, protein: 4.3, carbs: 45, fat: 0.4, confidence: 'medium' },
      { name: 'Steamed Broccoli', serving: '1 cup', calories: 55, protein: 3.7, carbs: 11, fat: 0.6, confidence: 'medium' },
    ],
  };

  return normalizeParsedResult(
    {
      items: chosen.items,
      notes:
        'Demo mode simulated photo breakdown — feel free to edit any item below, or add a Gemini API key in Settings for real photo recognition.',
    },
    'demo'
  );
}

// ---------- UNIFIED ENTRY POINTS ----------

export async function analyzeFoodText(inputText, settings) {
  if (settings?.geminiApiKey?.trim()) {
    try {
      const parsed = await callGeminiApi({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        parts: [
          {
            text: `${SYSTEM_JSON_PROMPT}\n\nAnalyze the following meal description or restaurant menu text and estimate calories and macros for each food/drink item:\n\n"""${inputText}"""`,
          },
        ],
      });
      return normalizeParsedResult(parsed, 'gemini');
    } catch (err) {
      const fallback = analyzeTextOffline(inputText);
      return {
        ...fallback,
        warning: `Gemini API failed (${err.message}). Showing offline estimate instead.`,
      };
    }
  }

  await new Promise((r) => setTimeout(r, 350));
  return analyzeTextOffline(inputText);
}

export async function analyzeFoodPhoto({ base64, mimeType, fileName, caption }, settings) {
  if (settings?.geminiApiKey?.trim()) {
    try {
      const prompt = `${SYSTEM_JSON_PROMPT}\n\nAnalyze this food photo and identify every visible food and beverage item with estimated portion size, calories, protein, carbs, and fat.${
        caption?.trim() ? `\n\nUser note / context: "${caption.trim()}"` : ''
      }`;

      const parsed = await callGeminiApi({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        parts: [
          { text: prompt },
          { inlineData: { mimeType: mimeType || 'image/jpeg', data: base64 } },
        ],
      });
      return normalizeParsedResult(parsed, 'gemini');
    } catch (err) {
      const fallback = await analyzePhotoOffline(fileName, caption);
      return {
        ...fallback,
        warning: `Gemini Vision failed (${err.message}). Showing demo fallback instead.`,
      };
    }
  }

  return analyzePhotoOffline(fileName, caption);
}
