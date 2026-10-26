'use client';

import { useId } from 'react';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/* -------------------------------------------------------------------------
   Grafici SVG senza dipendenze, replicano quelli dei mockup:
   - LineChart : linea gialla con punti, griglia orizzontale tenue
   - DonutChart: ciambella con legenda a destra (ripartizione dispositivi)
   - Sparkline : mini linea per le card statistiche
   ------------------------------------------------------------------------- */

export interface SeriesPoint {
  label: string;
  value: number;
}

export function LineChart({
  data,
  tone = 'dark',
  height = 180,
  showArea = true,
  className,
}: {
  data: SeriesPoint[];
  /** `dark` = dentro le bande navy, `light` = dentro le card bianche. */
  tone?: 'dark' | 'light';
  height?: number;
  showArea?: boolean;
  className?: string;
}) {
  const tr = useT();
  const gradientId = useId();
  const W = 640;
  const H = height;
  const PAD = { top: 16, right: 12, bottom: 26, left: 34 };

  const values = data.map((d) => d.value);
  const max = Math.max(...values) * 1.12;
  const min = Math.min(...values, 0);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const x = (i: number) =>
    PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) =>
    PAD.top + innerH - ((v - min) / (max - min || 1)) * innerH;

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(d.value)}`).join(' ');
  const area = `${line} L${x(data.length - 1)},${PAD.top + innerH} L${x(0)},${PAD.top + innerH} Z`;

  const grid = tone === 'dark' ? 'rgba(255,255,255,0.08)' : 'var(--color-line)';
  const axis = tone === 'dark' ? 'rgba(255,255,255,0.45)' : 'var(--color-ink-subtle)';
  /* Il lime sul bianco non arriva a 2:1: sul chiaro la linea è verde scuro e
     il lime resta nell'area sotto, dove fa da campitura e non da segno. */
  const tratto = tone === 'dark' ? 'var(--color-yellow-500)' : 'var(--color-yellow-600)';
  const ticks = 4;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn('h-auto w-full', className)}
      role="img"
      aria-label={tr("Andamento: da {da} a {a}", { da: tr(data[0]?.label ?? ""), a: tr(data[data.length - 1]?.label ?? "") })}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-yellow-500)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--color-yellow-500)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {Array.from({ length: ticks + 1 }).map((_, i) => {
        const gy = PAD.top + (i / ticks) * innerH;
        const value = Math.round(max - (i / ticks) * (max - min));
        return (
          <g key={i}>
            <line x1={PAD.left} y1={gy} x2={W - PAD.right} y2={gy} stroke={grid} strokeWidth="1" />
            <text x={PAD.left - 8} y={gy + 3} textAnchor="end" fontSize="10" fill={axis}>
              {value >= 10000
                ? `${(value / 1000).toFixed(0)}K`
                : value.toLocaleString('it-IT')}
            </text>
          </g>
        );
      })}

      {showArea && <path d={area} fill={`url(#${gradientId})`} />}
      <path
        d={line}
        fill="none"
        stroke={tratto}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {data.map((d, i) => (
        <circle
          key={d.label}
          cx={x(i)}
          cy={y(d.value)}
          r="3"
          fill={tratto}
        />
      ))}

      {data.map((d, i) =>
        i % Math.ceil(data.length / 6) === 0 ? (
          <text
            key={`lbl-${d.label}`}
            x={x(i)}
            y={H - 8}
            textAnchor="middle"
            fontSize="10"
            fill={axis}
          >
            {tr(d.label)}
          </text>
        ) : null,
      )}
    </svg>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  slices,
  tone = 'dark',
  size = 128,
  title,
  className,
}: {
  slices: DonutSlice[];
  tone?: 'dark' | 'light';
  size?: number;
  title?: string;
  className?: string;
}) {
  const tr = useT();
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className={cn('flex flex-wrap items-center gap-5', className)}>
      <svg
        viewBox="0 0 120 120"
        style={{ width: size, height: size }}
        className="shrink-0 -rotate-90"
        role="img"
        aria-label={tr(title) ?? tr("Ripartizione")}
      >
        {slices.map((s) => {
          const len = (s.value / total) * c;
          const dash = `${len} ${c - len}`;
          const el = (
            <circle
              key={s.label}
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="17"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>

      <ul className="min-w-[8rem] flex-1 space-y-2">
        {title && (
          <li
            className={cn(
              'mb-1 text-label font-bold',
              tone === 'dark' ? 'text-white' : 'text-ink',
            )}
          >
            {tr(title)}
          </li>
        )}
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-label">
            <span
              className="size-2 shrink-0 rounded-pill"
              style={{ backgroundColor: s.color }}
              aria-hidden
            />
            <span className={tone === 'dark' ? 'text-white/70' : 'text-ink-muted'}>
              {tr(s.label)}
            </span>
            <span
              className={cn(
                'ml-auto font-semibold',
                tone === 'dark' ? 'text-white' : 'text-ink',
              )}
            >
              {Math.round((s.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Sparkline({
  data,
  color = 'var(--color-yellow-600)',
  className,
}: {
  data: number[];
  color?: string;
  className?: string;
}) {
  const W = 120;
  const H = 32;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const d = data
    .map((v, i) => {
      const px = (i / (data.length - 1)) * W;
      const py = H - ((v - min) / (max - min || 1)) * (H - 4) - 2;
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('h-8 w-full', className)} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
