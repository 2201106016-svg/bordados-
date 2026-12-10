import React from 'react';
import type { DataStatus } from '../../types/pdh';
import { statusLabel } from '../../utils/calculations';

interface DataStatusLineProps {
  status: DataStatus;
  source?: string;
  unit?: string;
  period?: string;
}

const STATUS_STYLE: Record<DataStatus, { marker: string; text: string }> = {
  real_verificado: {
    marker: 'bg-[#15803D]',
    text: 'text-[#166534]',
  },
  meta: {
    marker: 'bg-[#4A153B]',
    text: 'text-[#4A153B]',
  },
  proyeccion: {
    marker: 'bg-[#8E1747]',
    text: 'text-[#8E1747]',
  },
  simulado: {
    marker: 'bg-[#E85D3F]',
    text: 'text-[#B83B20]',
  },
  pendiente_captura: {
    marker: 'bg-[#B45309]',
    text: 'text-[#92400E]',
  },
  linea_base_pendiente: {
    marker: 'bg-[#D97706]',
    text: 'text-[#92400E]',
  },
  no_disponible: {
    marker: 'bg-[#6B6369]',
    text: 'text-[#524B50]',
  },
};

export const DataStatusLine: React.FC<DataStatusLineProps> = ({
  status,
  source,
  unit,
  period,
}) => {
  const style = STATUS_STYLE[status];

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-snug text-[#6B6369]">
      <span className={`inline-flex items-center gap-1.5 font-medium ${style.text}`}>
        <span className={`w-1.5 h-1.5 shrink-0 ${style.marker}`} aria-hidden="true" />
        <span>{statusLabel(status)}</span>
      </span>
      {unit && (
        <>
          <span aria-hidden="true">·</span>
          <span>{unit}</span>
        </>
      )}
      {period && (
        <>
          <span aria-hidden="true">·</span>
          <span>{period}</span>
        </>
      )}
      {source && (
        <>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[240px]" title={source}>
            {source}
          </span>
        </>
      )}
    </div>
  );
};

interface KpiCardProps {
  label: string;
  value: string;
  status: DataStatus;
  source: string;
  unit?: string;
  period?: string;
  detail?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  status,
  source,
  unit,
  period,
  detail,
}) => {
  return (
    <div className="bg-white border border-[#E5DDD2] p-4 flex flex-col justify-between gap-2 transition-colors hover:border-[#8E1747]/40">
      <div className="text-xs font-medium text-[#524B50] leading-snug">{label}</div>
      <div className="font-mono tabular-nums text-2xl sm:text-[26px] font-semibold text-[#1E1B1E] tracking-tight leading-none">
        {value}
      </div>
      {detail && <p className="text-xs text-[#6B6369] leading-snug">{detail}</p>}
      <div className="pt-2 border-t border-[#F0E9DF]">
        <DataStatusLine status={status} source={source} unit={unit} period={period} />
      </div>
    </div>
  );
};

interface GoalProgressBarProps {
  label: string;
  current: number | null;
  target: number;
  unit: string;
  status: DataStatus;
  simulatedExtra?: number;
  note?: string;
}

export const GoalProgressBar: React.FC<GoalProgressBarProps> = ({
  label,
  current,
  target,
  unit,
  status,
  simulatedExtra = 0,
  note,
}) => {
  const realNum = current ?? 0;
  const realPct = target > 0 ? Math.min(100, (realNum / target) * 100) : 0;
  const simPct =
    target > 0
      ? Math.min(100 - realPct, (simulatedExtra / target) * 100)
      : 0;

  return (
    <div className="bg-white border border-[#E5DDD2] p-4 space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold text-[#1E1B1E]">{label}</span>
        <span className="font-mono tabular-nums text-sm font-semibold text-[#4A153B] whitespace-nowrap">
          {current !== null ? `${realNum} de ${target}` : `Pendiente · Meta ${target}`} {unit}
        </span>
      </div>
      <div className="h-2.5 w-full bg-[#F3EDE3] border border-[#E5DDD2] overflow-hidden flex">
        {realPct > 0 && (
          <div
            className="h-full bg-[#4A153B]"
            style={{ width: `${Math.max(2, realPct)}%` }}
          />
        )}
        {simPct > 0 && (
          <div
            className="h-full bg-[#E85D3F]/75"
            style={{ width: `${Math.max(2, simPct)}%` }}
            title={`Simulado: +${simulatedExtra}`}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DataStatusLine status={status} source={note} />
        <span className="font-mono tabular-nums text-[11px] text-[#6B6369]">
          {realPct.toFixed(1)}% real
          {simulatedExtra > 0 ? ` · +${simulatedExtra} piloto` : ''}
        </span>
      </div>
    </div>
  );
};
