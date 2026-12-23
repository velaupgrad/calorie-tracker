#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'nutrilens-data.json');

const MEAL_ORDER = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
];

function getYesterdayDateKey() {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const args = process.argv.slice(2);
const dateArgIdx = args.indexOf('--date');
const targetDate =
  dateArgIdx !== -1 && args[dateArgIdx + 1] ? args[dateArgIdx + 1] : getYesterdayDateKey();
const outArgIdx = args.indexOf('--out');
const outPath = outArgIdx !== -1 && args[outArgIdx + 1] ? args[outArgIdx + 1] : null;

let payload = {
  settings: { calorieGoal: 2000, proteinGoal: 150, carbsGoal: 200, fatGoal: 67 },
  entries: [],
};

if (fs.existsSync(DATA_FILE)) {
  try {
    payload = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    // fallback to empty
  }
}

const settings = payload.settings || {
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 200,
  fatGoal: 67,
};
const dayEntries = (payload.entries || []).filter((e) => e.date === targetDate);

const totals = dayEntries.reduce(
  (acc, item) => ({
    calories: acc.calories + (Number(item.calories) || 0),
    protein: acc.protein + (Number(item.protein) || 0),
    carbs: acc.carbs + (Number(item.carbs) || 0),
    fat: acc.fat + (Number(item.fat) || 0),
  }),
  { calories: 0, protein: 0, carbs: 0, fat: 0 }
);

const remaining = Math.round(settings.calorieGoal - totals.calories);
const statusText =
  remaining >= 0
    ? `${remaining.toLocaleString()} kcal under goal`
    : `${Math.abs(remaining).toLocaleString()} kcal over goal`;
const statusColor = remaining >= 0 ? '#059669' : '#e11d48';

const mealSectionsHtml =
  dayEntries.length === 0
    ? `<p style="color:#78716c;font-size:14px;margin:16px 0;">No food entries were logged in NutriLens on <strong>${escapeHtml(
        targetDate
      )}</strong>.</p>`
    : MEAL_ORDER.map((meal) => {
        const items = dayEntries.filter((e) => e.meal === meal.id);
        if (items.length === 0) return '';
        const mealCal = Math.round(items.reduce((s, i) => s + (Number(i.calories) || 0), 0));
        const rows = items
          .map(
            (i) => `
          <tr>
            <td style="padding:8px 10px;border-bottom:1px solid #f0ede8;color:#1c1917;font-weight:500;">${escapeHtml(
              i.name
            )}<div style="font-size:12px;color:#78716c;font-weight:400;">${escapeHtml(
              i.serving
            )}</div></td>
            <td style="padding:8px 10px;border-bottom:1px solid #f0ede8;text-align:right;font-weight:600;color:#1c1917;">${Math.round(
              i.calories
            )} kcal</td>
            <td style="padding:8px 10px;border-bottom:1px solid #f0ede8;text-align:right;font-size:12px;color:#57534e;">P ${Math.round(
              i.protein
            )}g · C ${Math.round(i.carbs)}g · F ${Math.round(i.fat)}g</td>
          </tr>`
          )
          .join('');
        return `
        <h3 style="margin:20px 0 8px;font-size:15px;color:#1c1917;">${escapeHtml(
          meal.label
        )} <span style="font-weight:400;color:#78716c;font-size:13px;">(${mealCal} kcal)</span></h3>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e8e5df;border-radius:8px;font-size:13px;">
          <thead>
            <tr style="background:#f8f7f4;color:#78716c;font-size:11px;text-transform:uppercase;">
              <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #e8e5df;">Item</th>
              <th style="padding:8px 10px;text-align:right;border-bottom:1px solid #e8e5df;">Calories</th>
              <th style="padding:8px 10px;text-align:right;border-bottom:1px solid #e8e5df;">Macros</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`;
      }).join('');

const html = `<!doctype html>
<html>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8f7f4;padding:20px;color:#1c1917;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e8e5df;border-radius:14px;padding:24px;">
    <h2 style="margin:0 0 4px;font-size:20px;color:#1c1917;">NutriLens Daily Calorie Summary</h2>
    <p style="margin:0 0 18px;font-size:13px;color:#78716c;">Intake logged for <strong>${escapeHtml(
      targetDate
    )}</strong></p>

    <table style="width:100%;border-collapse:collapse;background:#faf9f6;border:1px solid #e8e5df;border-radius:10px;margin-bottom:18px;">
      <tr>
        <td style="padding:14px;text-align:center;border-right:1px solid #e8e5df;">
          <div style="font-size:11px;text-transform:uppercase;color:#78716c;">Calories</div>
          <div style="font-size:20px;font-weight:700;color:#1c1917;margin-top:2px;">${Math.round(
            totals.calories
          ).toLocaleString()}</div>
          <div style="font-size:11px;color:${statusColor};font-weight:600;margin-top:2px;">${statusText}</div>
        </td>
        <td style="padding:14px;text-align:center;border-right:1px solid #e8e5df;">
          <div style="font-size:11px;text-transform:uppercase;color:#78716c;">Protein</div>
          <div style="font-size:16px;font-weight:700;color:#2563eb;margin-top:2px;">${Math.round(
            totals.protein
          )}g</div>
          <div style="font-size:11px;color:#78716c;">/ ${settings.proteinGoal}g</div>
        </td>
        <td style="padding:14px;text-align:center;border-right:1px solid #e8e5df;">
          <div style="font-size:11px;text-transform:uppercase;color:#78716c;">Carbs</div>
          <div style="font-size:16px;font-weight:700;color:#d97706;margin-top:2px;">${Math.round(
            totals.carbs
          )}g</div>
          <div style="font-size:11px;color:#78716c;">/ ${settings.carbsGoal}g</div>
        </td>
        <td style="padding:14px;text-align:center;">
          <div style="font-size:11px;text-transform:uppercase;color:#78716c;">Fat</div>
          <div style="font-size:16px;font-weight:700;color:#e11d48;margin-top:2px;">${Math.round(
            totals.fat
          )}g</div>
          <div style="font-size:11px;color:#78716c;">/ ${settings.fatGoal}g</div>
        </td>
      </tr>
    </table>

    ${mealSectionsHtml}

    <p style="margin:22px 0 0;font-size:12px;color:#a8a29e;">Sent automatically by NutriLens · Goal: ${settings.calorieGoal.toLocaleString()} kcal/day</p>
  </div>
</body>
</html>`;

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf-8');
  console.log(
    JSON.stringify({
      ok: true,
      date: targetDate,
      items: dayEntries.length,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      outPath,
    })
  );
} else {
  process.stdout.write(html);
}
