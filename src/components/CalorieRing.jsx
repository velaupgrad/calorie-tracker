import React from 'react';

export function CalorieRing({ consumed, goal }) {
  const safeGoal = Math.max(1, goal || 2000);
  const ratio = consumed / safeGoal;
  const clamped = Math.min(1, Math.max(0, ratio));
  const isOver = consumed > safeGoal;
  const remaining = Math.round(safeGoal - consumed);

  const size = 196;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  const ringColor = isOver ? '#F43F5E' : ratio >= 0.85 ? '#059669' : '#10B981';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EFECE6"
          strokeWidth={strokeWidth}
        />
        {/* Active progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
          {isOver ? 'Over Goal' : 'Remaining'}
        </span>
        <span
          className={`font-display text-3xl font-extrabold tracking-tight tabular-nums mt-0.5 ${
            isOver ? 'text-rose-600' : 'text-stone-900'
          }`}
        >
          {Math.abs(remaining).toLocaleString()}
        </span>
        <span className="text-xs font-medium text-stone-500 mt-0.5 tabular-nums">
          {Math.round(consumed).toLocaleString()} / {safeGoal.toLocaleString()} kcal
        </span>
      </div>
    </div>
  );
}

export function MacroBar({ label, value, goal, colorClass, dotClass }) {
  const safeGoal = Math.max(1, goal || 1);
  const pct = Math.min(100, Math.round((value / safeGoal) * 100));
  const isOver = value > safeGoal;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
          <span className="font-medium text-stone-700">{label}</span>
        </div>
        <div className="tabular-nums text-xs">
          <span className={`font-semibold ${isOver ? 'text-rose-600' : 'text-stone-900'}`}>
            {Math.round(value)}g
          </span>
          <span className="text-stone-400"> / {safeGoal}g</span>
        </div>
      </div>
      <div className="h-2 w-full rounded-full bg-[#EFECE6] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isOver ? 'bg-rose-500' : colorClass
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
