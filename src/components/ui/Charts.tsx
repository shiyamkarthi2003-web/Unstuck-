import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UNSTUCK_EASE, UNSTUCK_SPRING } from './MotionPrimitives';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string | number;
  size?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  centerLabel,
  centerValue,
  size = 164,
}) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = 58;
  const stroke = 18;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
          <circle cx="75" cy="75" r={radius} fill="none" stroke="var(--chart-track)" strokeWidth={stroke} />
          {segments.map((seg, idx) => {
            const pct = seg.value / total;
            const dash = pct * circumference;
            const currentOffset = offset;
            offset += dash;
            const isHovered = hovered === seg.label;
            return (
              <motion.circle
                key={seg.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeDasharray={`${dash} ${circumference - dash}`}
                initial={{ strokeDashoffset: -currentOffset + dash, opacity: 0 }}
                animate={{
                  strokeDashoffset: -currentOffset,
                  strokeWidth: isHovered ? stroke + 4 : stroke,
                  opacity: hovered && !isHovered ? 0.55 : 1,
                }}
                transition={{
                  strokeDashoffset: { duration: 0.65, delay: idx * 0.06, ease: UNSTUCK_EASE },
                  strokeWidth: UNSTUCK_SPRING,
                  opacity: { duration: 0.2 },
                }}
                className="cursor-pointer"
                onMouseEnter={() => setHovered(seg.label)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={hovered ?? 'total'}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col items-center"
            >
              <span className="text-[22px] font-bold text-[#202224] tabular-nums leading-none">
                {hovered
                  ? segments.find((s) => s.label === hovered)?.value
                  : centerValue ?? total}
              </span>
              <span className="text-[11px] font-semibold text-[#6B7280] mt-1 text-center px-2">
                {hovered ?? centerLabel ?? 'Total'}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg) => {
          const pct = Math.round((seg.value / total) * 100);
          return (
            <div
              key={seg.label}
              onMouseEnter={() => setHovered(seg.label)}
              onMouseLeave={() => setHovered(null)}
              className={`flex items-center justify-between gap-3 text-[12.5px] px-2.5 py-1.5 rounded-[6px] transition-colors cursor-pointer ${
                hovered === seg.label ? 'bg-[#F8FAFC]' : ''
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-[#202224] font-medium truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums shrink-0">
                <span className="font-bold text-[#202224]">{seg.value}</span>
                <span className="text-[#6B7280] text-[11.5px] w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface BarDatum {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
  formattedValue?: string;
}

interface BarChartProps {
  data: BarDatum[];
  height?: number;
  defaultColor?: string;
  secondaryColor?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 190,
  defaultColor = '#4379EE',
  secondaryColor = '#CBD5E1',
  primaryLabel,
  secondaryLabel,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const max = Math.max(
    1,
    ...data.map((d) => Math.max(d.value, d.secondaryValue ?? 0))
  );

  return (
    <div className="w-full">
      {(primaryLabel || secondaryLabel) && (
        <div className="flex items-center gap-4 mb-3 text-[12px] text-[#6B7280]">
          {primaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: defaultColor }} />
              {primaryLabel}
            </span>
          )}
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: secondaryColor }} />
              {secondaryLabel}
            </span>
          )}
        </div>
      )}
      <div className="flex items-end justify-between gap-2.5 pt-6" style={{ height }}>
        {data.map((d, idx) => {
          const pct = Math.max(4, Math.round((d.value / max) * 100));
          const secPct =
            d.secondaryValue !== undefined
              ? Math.max(4, Math.round((d.secondaryValue / max) * 100))
              : null;
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
            >
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 2, scale: 0.94 }}
                    transition={{ duration: 0.14 }}
                    className="absolute -top-6 z-10 px-2 py-0.5 rounded bg-[var(--chart-tooltip-bg)] border border-[var(--chart-tooltip-border)] text-[var(--chart-tooltip-text)] text-[11px] font-semibold whitespace-nowrap shadow-md"
                  >
                    {d.formattedValue ?? d.value}
                    {d.secondaryValue !== undefined ? ` / ${d.secondaryValue}` : ''}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="w-full flex items-end justify-center gap-1 h-[calc(100%-24px)]">
                <motion.div
                  className="w-full max-w-[26px] rounded-t-[5px]"
                  initial={{ height: '0%' }}
                  animate={{
                    height: `${pct}%`,
                    opacity: hoveredIdx !== null && !isHovered ? 0.6 : 1,
                    scaleY: isHovered ? 1.03 : 1,
                  }}
                  transition={{
                    height: { duration: 0.55, delay: idx * 0.05, ease: UNSTUCK_EASE },
                    opacity: { duration: 0.15 },
                    scaleY: UNSTUCK_SPRING,
                  }}
                  style={{
                    transformOrigin: 'bottom',
                    backgroundColor: d.color ?? defaultColor,
                  }}
                />
                {secPct !== null && (
                  <motion.div
                    className="w-full max-w-[16px] rounded-t-[5px]"
                    initial={{ height: '0%' }}
                    animate={{
                      height: `${secPct}%`,
                      opacity: hoveredIdx !== null && !isHovered ? 0.6 : 1,
                    }}
                    transition={{
                      height: { duration: 0.55, delay: idx * 0.05 + 0.04, ease: UNSTUCK_EASE },
                      opacity: { duration: 0.15 },
                    }}
                    style={{
                      backgroundColor: secondaryColor,
                    }}
                  />
                )}
              </div>
              <span className="text-[11px] text-[#6B7280] font-medium mt-2 truncate max-w-full">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TrendSeriesPoint {
  label: string;
  value: number;
}

interface LineTrendChartProps {
  data: TrendSeriesPoint[];
  color?: string;
  height?: number;
  unitPrefix?: string;
}

export const LineTrendChart: React.FC<LineTrendChartProps> = ({
  data,
  color = '#4379EE',
  height = 170,
  unitPrefix = '',
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 520;
  const h = height;
  const padX = 28;
  const padY = 22;
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const minVal = Math.min(0, ...data.map((d) => d.value));
  const range = maxVal - minVal || 1;

  const points = data.map((d, i) => {
    const x = padX + (i / Math.max(1, data.length - 1)) * (w - padX * 2);
    const y = h - padY - ((d.value - minVal) / range) * (h - padY * 2);
    return { x, y, ...d };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1]?.x ?? padX} ${h - padY} L ${padX} ${h - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full overflow-visible" style={{ height }}>
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = h - padY - t * (h - padY * 2);
          return <line key={t} x1={padX} y1={y} x2={w - padX} y2={y} stroke="var(--chart-grid)" strokeWidth="1" />;
        })}
        <motion.path
          d={areaD}
          fill={`url(#grad-${color.replace('#', '')})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        />
        <motion.path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.85, ease: UNSTUCK_EASE }}
        />
        {points.map((p, i) => (
          <g key={p.label}>
            <motion.circle
              cx={p.x}
              cy={p.y}
              fill="var(--color-surface)"
              stroke={color}
              strokeWidth="2.2"
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                r: hoverIdx === i ? 6 : 3.8,
              }}
              transition={{
                scale: { delay: 0.25 + i * 0.06, ...UNSTUCK_SPRING },
                r: UNSTUCK_SPRING,
              }}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
            <text x={p.x} y={h - 4} textAnchor="middle" className="fill-[var(--chart-axis)] text-[10.5px]">
              {p.label}
            </text>
            {hoverIdx === i && (
              <g transform={`translate(${p.x}, ${Math.max(18, p.y - 14)})`}>
                <rect
                  x="-34"
                  y="-16"
                  width="68"
                  height="20"
                  rx="4"
                  fill="var(--chart-tooltip-bg)"
                  stroke="var(--chart-tooltip-border)"
                  strokeWidth="1"
                />
                <text x="0" y="-3" textAnchor="middle" className="fill-[var(--chart-tooltip-text)] text-[10px] font-semibold">
                  {unitPrefix}
                  {p.value}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};
