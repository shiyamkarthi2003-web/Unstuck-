import React, { useEffect, useId, useState } from 'react';
import confetti from 'canvas-confetti';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';

/**
 * Shared UNSTUCK motion tokens aligned with Stitch spec:
 * - surface-enter: 200ms cubic-bezier(0.2, 0, 0, 1)
 * - state-change: 120ms ease-out
 */
export const UNSTUCK_EASE = [0.2, 0, 0, 1] as const;

export const UNSTUCK_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 32,
  mass: 0.78,
};

export const UNSTUCK_GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
};

/**
 * Clean page transition wrapper when navigating across UNSTUCK modules.
 */
export const PageTransition: React.FC<{ pageKey: string; children: React.ReactNode }> = ({
  pageKey,
  children,
}) => (
  <motion.div
    key={pageKey}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2, ease: UNSTUCK_EASE }}
  >
    {children}
  </motion.div>
);

/**
 * Stagger container & item for KPI grids and card collections.
 */
export const StaggerContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div
    initial="hidden"
    animate="show"
    variants={{
      hidden: {},
      show: {
        transition: {
          staggerChildren: 0.04,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 10 },
      show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.24, ease: UNSTUCK_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

/**
 * Smooth numeric count-up / interpolation for KPI figures.
 */
interface AnimatedNumberProps {
  value: number;
  formatter?: (n: number) => string;
  duration?: number;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  formatter = (n) => Math.round(n).toLocaleString('en-IN'),
  duration = 0.7,
}) => {
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(prefersReduced ? value : 0);
  const [display, setDisplay] = useState(() => formatter(prefersReduced ? value : 0));

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(formatter(value));
      return;
    }
    const controls = animate(mv, value, {
      duration,
      ease: UNSTUCK_EASE,
      onUpdate: (latest) => setDisplay(formatter(latest)),
    });
    return () => controls.stop();
  }, [value, duration, prefersReduced]);

  return <span className="tabular-nums">{display}</span>;
};

/**
 * Segmented control with shared layoutId sliding indicator (Today/Week/Month, Kanban/Table, etc.).
 */
export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

export function SegmentedPillGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'View switcher',
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel?: string;
}) {
  const groupId = useId();
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center bg-white border border-[#E5E7EB] rounded-[8px] p-0.5 shadow-[0_1px_2px_rgba(32,34,36,0.03)]"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative px-3 py-1.5 rounded-[6px] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-120 whitespace-nowrap ${
              active ? 'text-[#1157CB]' : 'text-[#6B7280] hover:text-[#202224]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-pill-${groupId}`}
                transition={UNSTUCK_SPRING}
                className="absolute inset-0 rounded-[6px] bg-[#EEF0FF] z-0"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon}
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Animated horizontal pipeline / metric bar matching Stitch's Sales Pipeline Overview.
 */
export const AnimatedStageBar: React.FC<{
  label: string;
  valueLabel: string;
  percent: number;
  barColor: string;
  textColor?: string;
  delay?: number;
  onClick?: () => void;
}> = ({ label, valueLabel, percent, barColor, textColor = 'var(--color-text-primary)', delay = 0, onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`grid grid-cols-12 items-center gap-2 py-1 px-1.5 -mx-1.5 rounded-[6px] transition-colors ${
        onClick ? 'cursor-pointer hover:bg-[#F8FAFC]' : ''
      }`}
    >
      <span className="col-span-4 sm:col-span-3 text-[12.5px] font-semibold truncate" style={{ color: textColor }}>
        {label}
      </span>
      <div className="col-span-5 sm:col-span-6 h-2.5 bg-[#F8FAFC] border border-[#E5E7EB]/60 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(4, Math.min(100, percent))}%`, opacity: hovered ? 0.88 : 1 }}
          transition={{ duration: 0.65, delay, ease: UNSTUCK_EASE }}
        />
      </div>
      <span
        className="col-span-3 text-right text-[12.5px] font-semibold tabular-nums whitespace-nowrap"
        style={{ color: textColor }}
      >
        {valueLabel}
      </span>
    </div>
  );
};

/**
 * Subtle live status beacon used on active Check-In / Break / Automation states.
 */
export const LivePulseBeacon: React.FC<{
  tone?: 'success' | 'warning' | 'info' | 'neutral';
  active?: boolean;
}> = ({ tone = 'success', active = true }) => {
  const prefersReduced = useReducedMotion();
  const colorMap = {
    success: 'bg-[#16A36A]',
    warning: 'bg-[#E9A23B]',
    info: 'bg-[#4379EE]',
    neutral: 'bg-[#9CA3AF]',
  };

  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {active && !prefersReduced && (
        <motion.span
          className={`absolute inline-flex h-full w-full rounded-full opacity-70 ${colorMap[tone]}`}
          animate={{ scale: [1, 2.2, 1], opacity: [0.65, 0, 0.65] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${colorMap[tone]}`} />
    </span>
  );
};

/**
 * Animated SVG signal connector for Workflow Automation Builder nodes.
 */
export const AnimatedSignalConnector: React.FC<{
  active?: boolean;
  done?: boolean;
}> = ({ active = false, done = false }) => {
  const prefersReduced = useReducedMotion();
  const stroke = done ? '#0F8A58' : active ? '#4379EE' : '#D1D5DB';

  return (
    <div className="flex justify-center py-0.5">
      <svg width="24" height="32" viewBox="0 0 24 32" className="overflow-visible">
        <line x1="12" y1="0" x2="12" y2="26" stroke="var(--color-border)" strokeWidth="2" strokeLinecap="round" />
        <motion.line
          x1="12"
          y1="0"
          x2="12"
          y2="26"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: done || active ? 1 : 0 }}
          transition={{ duration: 0.35, ease: UNSTUCK_EASE }}
        />
        <path d="M7 22 L12 28 L17 22" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {active && !prefersReduced && (
          <motion.circle
            cx="12"
            r="3.5"
            fill="#4379EE"
            initial={{ cy: 2, opacity: 0.9 }}
            animate={{ cy: [2, 26], opacity: [1, 0.3] }}
            transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  );
};

/**
 * Animated radial shift progress ring for Employee Attendance Check-In & Mobile screens.
 */
interface ShiftRadialGaugeProps {
  minutesWorked: number;
  targetMinutes?: number;
  status: 'before' | 'working' | 'break' | 'completed';
  size?: number;
  label?: string;
}

export const ShiftRadialGauge: React.FC<ShiftRadialGaugeProps> = ({
  minutesWorked,
  targetMinutes = 540,
  status,
  size = 108,
  label,
}) => {
  const radius = 44;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const pct =
    status === 'before'
      ? 0
      : status === 'completed'
      ? 1
      : Math.min(1, Math.max(0.06, minutesWorked / Math.max(1, targetMinutes)));

  const strokeColor =
    status === 'break'
      ? '#9D6D28'
      : status === 'completed' || status === 'working'
      ? '#16A36A'
      : '#D1D5DB';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
        <circle cx="54" cy="54" r={radius} fill="none" stroke="var(--chart-track)" strokeWidth={stroke} />
        <motion.circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 0.7, ease: UNSTUCK_EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-[16px] font-bold text-[#202224] tabular-nums leading-none">
          {Math.round(pct * 100)}%
        </span>
        <span className="text-[10px] font-semibold text-[#6B7280] mt-1">{label ?? 'Shift Goal'}</span>
      </div>
    </div>
  );
};

/**
 * Celebratory confetti burst for Won Deals & Lead Conversions (respects reduced motion).
 */
export function triggerWinConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try {
    confetti({
      particleCount: 60,
      spread: 68,
      origin: { y: 0.65 },
      colors: ['#2D60D3', '#4379EE', '#16A36A', '#E9A23B'],
      disableForReducedMotion: true,
    });
  } catch {
    // ignore in headless environments
  }
}
