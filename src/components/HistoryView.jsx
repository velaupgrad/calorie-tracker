import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  TrendingUp,
  Calendar as CalendarIcon,
  Target,
} from 'lucide-react';
import { getLastNDays, getMonthGrid, sumMacros, toDateKey } from '../lib/storage';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HistoryView({ entries, settings, selectedDate, onJumpToDate }) {
  const [rangeDays, setRangeDays] = useState(7);
  const [hoveredDay, setHoveredDay] = useState(null);

  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());

  // Group entries by dateKey
  const byDate = useMemo(() => {
    const map = {};
    for (const entry of entries) {
      if (!map[entry.date]) map[entry.date] = [];
      map[entry.date].push(entry);
    }
    return map;
  }, [entries]);

  const trendDays = useMemo(() => {
    const keys = getLastNDays(rangeDays);
    return keys.map((dateKey) => {
      const dayEntries = byDate[dateKey] || [];
      const totals = sumMacros(dayEntries);
      const d = new Date(dateKey + 'T12:00:00');
      return {
        dateKey,
        shortDay: d.toLocaleDateString(undefined, { weekday: 'short' }),
        shortDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        count: dayEntries.length,
        ...totals,
      };
    });
  }, [byDate, rangeDays]);

  const loggedTrendDays = trendDays.filter((d) => d.calories > 0);
  const avgCalories =
    loggedTrendDays.length > 0
      ? Math.round(
          loggedTrendDays.reduce((s, d) => s + d.calories, 0) / loggedTrendDays.length
        )
      : 0;
  const avgProtein =
    loggedTrendDays.length > 0
      ? Math.round(
          loggedTrendDays.reduce((s, d) => s + d.protein, 0) / loggedTrendDays.length
        )
      : 0;
  const avgCarbs =
    loggedTrendDays.length > 0
      ? Math.round(
          loggedTrendDays.reduce((s, d) => s + d.carbs, 0) / loggedTrendDays.length
        )
      : 0;
  const avgFat =
    loggedTrendDays.length > 0
      ? Math.round(loggedTrendDays.reduce((s, d) => s + d.fat, 0) / loggedTrendDays.length)
      : 0;

  const daysOnTarget = loggedTrendDays.filter(
    (d) =>
      d.calories >= settings.calorieGoal * 0.85 &&
      d.calories <= settings.calorieGoal * 1.1
  ).length;

  const maxChartCal = Math.max(
    settings.calorieGoal * 1.15,
    ...trendDays.map((d) => d.calories),
    1000
  );
  const goalLinePct = Math.min(100, (settings.calorieGoal / maxChartCal) * 100);

  // Macro calorie split for the logged period
  const macroCalTotal = Math.max(1, avgProtein * 4 + avgCarbs * 4 + avgFat * 9);
  const proteinPct = Math.round(((avgProtein * 4) / macroCalTotal) * 100);
  const carbsPct = Math.round(((avgCarbs * 4) / macroCalTotal) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  // Calendar grid
  const monthCells = useMemo(() => getMonthGrid(calYear, calMonth), [calYear, calMonth]);
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  const todayKey = toDateKey(new Date());

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-stone-900 tracking-tight">
          History & Trends
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Track your calorie consistency, macro balance, and daily calendar log.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <Flame className="w-4 h-4 text-emerald-600" />
            <span>Avg Daily Calories</span>
          </div>
          <div className="font-display text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
            {avgCalories.toLocaleString()}
            <span className="text-xs font-medium text-stone-400 ml-1">kcal</span>
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Goal: {settings.calorieGoal.toLocaleString()} kcal
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <Target className="w-4 h-4 text-blue-500" />
            <span>Days On Target</span>
          </div>
          <div className="font-display text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
            {daysOnTarget}
            <span className="text-xs font-medium text-stone-400 ml-1">
              / {loggedTrendDays.length} logged
            </span>
          </div>
          <div className="text-[11px] text-stone-400 mt-1">Within 85%–110% of goal</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <span>Avg Daily Protein</span>
          </div>
          <div className="font-display text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
            {avgProtein}g
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Goal: {settings.proteinGoal}g / day
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E5DF] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <CalendarIcon className="w-4 h-4 text-rose-500" />
            <span>Total Logged Days</span>
          </div>
          <div className="font-display text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
            {Object.keys(byDate).length}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            {entries.length} total food items
          </div>
        </div>
      </div>

      {/* Trend Chart + Macro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Calorie Trend
              </h2>
              <p className="text-xs text-stone-500">
                Click any bar to inspect or edit that day&apos;s meals
              </p>
            </div>
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
              {[7, 14].map((days) => (
                <button
                  key={days}
                  onClick={() => setRangeDays(days)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    rangeDays === days
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          {/* Hover readout strip */}
          <div className="h-6 flex items-center justify-between text-xs">
            {hoveredDay ? (
              <div className="flex items-center gap-3 tabular-nums">
                <span className="font-semibold text-stone-900">{hoveredDay.shortDate}</span>
                <span className="font-bold text-emerald-700">
                  {Math.round(hoveredDay.calories)} kcal
                </span>
                <span className="text-stone-500">
                  P {Math.round(hoveredDay.protein)}g · C {Math.round(hoveredDay.carbs)}g · F{' '}
                  {Math.round(hoveredDay.fat)}g
                </span>
              </div>
            ) : (
              <span className="text-stone-400">
                Hover a bar for exact macros · Dashed line shows your{' '}
                {settings.calorieGoal.toLocaleString()} kcal daily goal
              </span>
            )}
          </div>

          {/* Bar chart */}
          <div className="relative h-52 pt-4">
            {/* Goal dashed line */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-emerald-500/70 pointer-events-none z-10 flex justify-start"
              style={{ bottom: `${goalLinePct}%` }}
            >
              <span className="-mt-5 text-[10px] font-semibold text-emerald-800 bg-emerald-50/95 border border-emerald-200/70 px-1.5 py-0.5 rounded shadow-2xs">
                Goal {settings.calorieGoal}
              </span>
            </div>

            <div className="h-full flex items-end justify-between gap-1.5 sm:gap-2.5">
              {trendDays.map((day) => {
                const heightPct = Math.min(100, (day.calories / maxChartCal) * 100);
                const isOver = day.calories > settings.calorieGoal * 1.05;
                const isSelected = day.dateKey === selectedDate;

                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() => onJumpToDate(day.dateKey)}
                    className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
                  >
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        className={`w-full max-w-10 rounded-t-lg transition-all duration-300 ${
                          day.calories === 0
                            ? 'bg-stone-100 h-1.5'
                            : isOver
                            ? 'bg-rose-400 group-hover:bg-rose-500'
                            : 'bg-emerald-500 group-hover:bg-emerald-600'
                        } ${isSelected ? 'ring-2 ring-stone-900 ring-offset-2' : ''}`}
                        style={day.calories > 0 ? { height: `${Math.max(4, heightPct)}%` } : undefined}
                      />
                    </div>
                    <span
                      className={`text-[10px] sm:text-[11px] mt-2 font-medium ${
                        day.dateKey === todayKey
                          ? 'text-emerald-700 font-bold'
                          : 'text-stone-500'
                      }`}
                    >
                      {rangeDays === 7 ? day.shortDay : day.dateKey.slice(8)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Average Macro Split Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-stone-900">
              {rangeDays}-Day Macro Split
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Share of calories from protein, carbs, and fat
            </p>
          </div>

          {loggedTrendDays.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-400">
              Log meals to see your macro breakdown.
            </div>
          ) : (
            <div className="space-y-5">
              {/* Segmented bar */}
              <div className="h-4 w-full rounded-full overflow-hidden flex bg-stone-100">
                <div
                  className="bg-blue-500 transition-all duration-500"
                  style={{ width: `${proteinPct}%` }}
                  title={`Protein ${proteinPct}%`}
                />
                <div
                  className="bg-amber-400 transition-all duration-500"
                  style={{ width: `${carbsPct}%` }}
                  title={`Carbs ${carbsPct}%`}
                />
                <div
                  className="bg-rose-400 transition-all duration-500"
                  style={{ width: `${fatPct}%` }}
                  title={`Fat ${fatPct}%`}
                />
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Protein', grams: avgProtein, pct: proteinPct, dot: 'bg-blue-500' },
                  { label: 'Carbs', grams: avgCarbs, pct: carbsPct, dot: 'bg-amber-400' },
                  { label: 'Fat', grams: avgFat, pct: fatPct, dot: 'bg-rose-400' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center justify-between text-sm py-1 border-b border-stone-100 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${m.dot}`} />
                      <span className="font-medium text-stone-700">{m.label}</span>
                    </div>
                    <div className="tabular-nums text-xs">
                      <span className="font-bold text-stone-900">{m.grams}g/day</span>
                      <span className="text-stone-400 ml-2">({m.pct}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-[11px] text-stone-400 bg-[#FAF9F6] rounded-xl p-3 border border-stone-100">
            Tip: Aim for 25–35% calories from protein to stay full while hitting your calorie goal.
          </div>
        </div>
      </div>

      {/* Monthly History Calendar */}
      <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-stone-900">
              Monthly Log Calendar
            </h2>
            <p className="text-xs text-stone-500">
              Select any date to view or edit that day&apos;s meals
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevMonth}
              className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-display text-sm font-bold text-stone-900 min-w-36 text-center">
              {monthLabel}
            </span>
            <button
              onClick={nextMonth}
              className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="text-center text-[11px] font-semibold uppercase tracking-wider text-stone-400 pb-1"
            >
              {wd}
            </div>
          ))}

          {monthCells.map((dateKey, idx) => {
            if (!dateKey) {
              return <div key={`empty_${idx}`} className="h-16 sm:h-20" />;
            }

            const dayItems = byDate[dateKey] || [];
            const dayCal = sumMacros(dayItems).calories;
            const dayNum = Number(dateKey.slice(8));
            const isToday = dateKey === todayKey;
            const isSelected = dateKey === selectedDate;

            let badgeClass = 'bg-stone-100 text-stone-400';
            if (dayCal > 0) {
              if (dayCal > settings.calorieGoal * 1.1) {
                badgeClass = 'bg-rose-100 text-rose-700';
              } else if (dayCal >= settings.calorieGoal * 0.8) {
                badgeClass = 'bg-emerald-100 text-emerald-800';
              } else {
                badgeClass = 'bg-amber-100 text-amber-800';
              }
            }

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onJumpToDate(dateKey)}
                className={`h-16 sm:h-20 rounded-xl border p-2 flex flex-col justify-between text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                    : isToday
                    ? 'border-emerald-400 bg-emerald-50/40'
                    : 'border-stone-200/80 hover:border-stone-300 hover:bg-stone-50/60'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isToday ? 'text-emerald-700' : 'text-stone-700'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {dayCal > 0 && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        dayCal > settings.calorieGoal * 1.1
                          ? 'bg-rose-500'
                          : dayCal >= settings.calorieGoal * 0.8
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                      }`}
                    />
                  )}
                </div>

                {dayCal > 0 ? (
                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums truncate ${badgeClass}`}
                  >
                    {Math.round(dayCal)}
                  </span>
                ) : (
                  <span className="text-[10px] text-stone-300">—</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-stone-100 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> On target (80%–110%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Under 80%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Over 110%
          </span>
        </div>
      </div>
    </div>
  );
}
