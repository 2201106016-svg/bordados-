import React, { useState } from 'react';

export interface BarDatum {
  label: string;
  value: number;
  target?: number;
  color?: string;
  note?: string;
}

export const InteractiveBarChart: React.FC<{
  data: BarDatum[];
  unit?: string;
  height?: number;
  formatValue?: (v: number) => string;
}> = ({ data, unit = '', height = 220, formatValue = (v) => String(v) }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.value, d.target ?? 0))
  );

  return (
    <div className="relative w-full">
      <div
        className="flex items-end justify-between gap-3 pt-6 pb-2 border-b border-[#E5DDD2]"
        style={{ height }}
      >
        {data.map((item, idx) => {
          const valPct = Math.min(100, (item.value / maxVal) * 100);
          const targetPct =
            item.target !== undefined
              ? Math.min(100, (item.target / maxVal) * 100)
              : null;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex-1 h-full flex items-end justify-center gap-1 group cursor-pointer"
            >
              {targetPct !== null && (
                <div
                  className="w-2.5 bg-[#EFE8DE] border border-[#D8CCBC] transition-opacity"
                  style={{ height: `${Math.max(4, targetPct)}%` }}
                  title={`Meta: ${formatValue(item.target!)} ${unit}`}
                />
              )}
              <div
                className="w-full max-w-[34px] transition-all duration-200"
                style={{
                  height: `${Math.max(3, valPct)}%`,
                  backgroundColor: item.color || '#8E1747',
                  opacity: hoveredIdx !== null && !isHovered ? 0.55 : 1,
                }}
              />
              {isHovered && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 bg-[#1E1B1E] text-white px-2.5 py-1.5 text-[11px] whitespace-nowrap pointer-events-none shadow-sm">
                  <div className="font-medium">{item.label}</div>
                  <div className="font-mono tabular-nums text-[#FAF7F2]">
                    Actual: {formatValue(item.value)} {unit}
                  </div>
                  {item.target !== undefined && (
                    <div className="font-mono tabular-nums text-[#E85D3F]">
                      Meta: {formatValue(item.target)} {unit}
                    </div>
                  )}
                  {item.note && <div className="text-[10px] text-white/75">{item.note}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-start justify-between gap-3 pt-2">
        {data.map((item) => (
          <div
            key={item.label}
            className="flex-1 text-center text-[11px] text-[#524B50] leading-tight truncate"
            title={item.label}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
  sublabel?: string;
}

export const InteractiveDonutChart: React.FC<{
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
  formatValue?: (v: number) => string;
}> = ({ segments, centerValue, centerLabel, formatValue = (v) => String(v) }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const total = Math.max(
    1,
    segments.reduce((acc, s) => acc + s.value, 0)
  );
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#F3EDE3"
            strokeWidth="22"
          />
          {segments.map((seg, idx) => {
            const dashLength = (seg.value / total) * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += dashLength;
            const isDimmed = activeIdx !== null && activeIdx !== idx;
            return (
              <circle
                key={seg.label}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={activeIdx === idx ? 25 : 22}
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                opacity={isDimmed ? 0.35 : 1}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="font-mono tabular-nums text-lg font-semibold text-[#1E1B1E]">
            {activeIdx !== null
              ? `${((segments[activeIdx].value / total) * 100).toFixed(1)}%`
              : centerValue}
          </span>
          <span className="text-[11px] text-[#6B6369] leading-tight">
            {activeIdx !== null ? segments[activeIdx].label : centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg, idx) => {
          const pct = ((seg.value / total) * 100).toFixed(1);
          return (
            <div
              key={seg.label}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F0E9DF] cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#1E1B1E] truncate">
                    {seg.label}
                  </div>
                  {seg.sublabel && (
                    <div className="text-[11px] text-[#6B6369] truncate">
                      {seg.sublabel}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <div className="text-xs font-semibold text-[#1E1B1E]">
                  {formatValue(seg.value)}
                </div>
                <div className="text-[11px] text-[#6B6369]">{pct}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface TrajectoryPoint {
  period: string;
  confirmed: number;
  pending: number;
  workshops: number;
}

export const TrajectoryComparisonChart: React.FC<{
  points: TrajectoryPoint[];
  formatCurrency: (v: number) => string;
}> = ({ points, formatCurrency }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxBudget = Math.max(
    1,
    ...points.map((p) => p.confirmed + p.pending)
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 items-end h-48 pt-6 border-b border-[#E5DDD2]">
        {points.map((pt, idx) => {
          const total = pt.confirmed + pt.pending;
          const totalH = (total / maxBudget) * 100;
          const confH = total > 0 ? (pt.confirmed / total) * 100 : 0;
          return (
            <div
              key={pt.period}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="relative h-full flex flex-col items-center justify-end cursor-pointer"
            >
              {hoverIdx === idx && (
                <div className="absolute -top-2 z-20 bg-[#1E1B1E] text-white px-2.5 py-1.5 text-[11px] whitespace-nowrap shadow-sm">
                  <div className="font-medium">Año {pt.period}</div>
                  <div className="font-mono tabular-nums">
                    Confirmado: {formatCurrency(pt.confirmed)}
                  </div>
                  <div className="font-mono tabular-nums text-[#E85D3F]">
                    Por procurar: {formatCurrency(pt.pending)}
                  </div>
                  <div className="font-mono tabular-nums text-white/80">
                    Meta talleres: {pt.workshops}
                  </div>
                </div>
              )}
              <div
                className="w-14 sm:w-16 flex flex-col justify-end overflow-hidden border border-[#E5DDD2]"
                style={{ height: `${Math.max(12, totalH)}%` }}
              >
                <div
                  className="w-full bg-[#F3EDE3]"
                  style={{ height: `${100 - confH}%` }}
                />
                <div
                  className="w-full bg-[#4A153B]"
                  style={{ height: `${confH}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-4 text-center">
        {points.map((pt) => (
          <div key={pt.period}>
            <div className="text-xs font-semibold text-[#1E1B1E]">{pt.period}</div>
            <div className="text-[11px] text-[#6B6369] font-mono tabular-nums">
              {pt.workshops} talleres meta
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
