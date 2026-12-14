import React, { useEffect, useId } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Loader2,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UNSTUCK_EASE, UNSTUCK_SPRING } from './MotionPrimitives';
import { getCompanyIconUrl, getPersonAvatarUrl } from '../../utils/avatarImage';

/* ---------------- BUTTON ---------------- */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconLeft,
  iconRight,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-120 focus-ring disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';
  const radius = 'rounded-[8px]';

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)] border border-transparent shadow-xs',
    secondary:
      'bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] border border-[var(--color-border-input)] hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-border-strong)]',
    tertiary:
      'bg-transparent text-[var(--color-on-primary-soft)] hover:bg-[var(--color-primary-soft)] border border-transparent dark:text-[#A0AEC0] dark:hover:bg-[#22344D] dark:hover:text-[#F1F5F9]',
    destructive:
      'bg-[#C93B3B] text-white hover:bg-[#B22E2E] border border-transparent dark:bg-[#3B1F29] dark:text-[#FCA5A5] dark:border-[#733440] dark:hover:bg-[#4D2835]',
    icon: 'bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border-input)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: variant === 'icon' ? 'h-8 w-8 p-0 text-xs' : 'h-8 px-3 text-[12px]',
    md: variant === 'icon' ? 'h-9 w-9 p-0 text-sm' : 'h-9 px-3.5 text-[13px]',
    lg: variant === 'icon' ? 'h-10 w-10 p-0 text-base' : 'h-11 px-5 text-[14px]',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.1 }}
      className={`${base} ${radius} ${variants[variant]} ${sizes[size]} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : iconLeft ? (
        <motion.span
          className="inline-flex items-center shrink-0"
          whileHover={{ scale: 1.15, rotate: -6 }}
          whileTap={{ scale: 0.85, rotate: 6 }}
          transition={UNSTUCK_SPRING}
        >
          {iconLeft}
        </motion.span>
      ) : null}
      {children}
      {!loading && iconRight && (
        <motion.span
          className="inline-flex items-center shrink-0"
          whileHover={{ x: 2, scale: 1.12 }}
          whileTap={{ scale: 0.88 }}
          transition={UNSTUCK_SPRING}
        >
          {iconRight}
        </motion.span>
      )}
    </motion.button>
  );
};

/* ---------------- CARD ---------------- */
interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', padding = 'md', onClick }) => {
  const pads = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_2px_rgba(32,34,36,0.04)] ${pads[padding]} ${
        onClick ? 'cursor-pointer hover:border-[#D1D5DB] transition-colors duration-120' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

/* ---------------- PAGE HEADER ---------------- */
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, badge, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="text-[13px] text-[#6B7280] mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
  </div>
);

/* ---------------- STATUS BADGE ---------------- */
export type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONE_MAP: Record<BadgeTone, { bg: string; text: string; border: string; dot: string }> = {
  success: {
    bg: 'bg-[var(--color-success-soft)]',
    text: 'text-[var(--color-on-success-soft)]',
    border: 'border-[var(--color-success-border)]/70',
    dot: 'bg-[var(--color-success-accent)]',
  },
  warning: {
    bg: 'bg-[var(--color-warning-soft)]',
    text: 'text-[var(--color-on-warning-soft)]',
    border: 'border-[var(--color-warning-border)]/70',
    dot: 'bg-[var(--color-warning-accent)]',
  },
  error: {
    bg: 'bg-[var(--color-error-soft)]',
    text: 'text-[var(--color-on-error-soft)]',
    border: 'border-[var(--color-error-border)]/70',
    dot: 'bg-[var(--color-error-accent)]',
  },
  info: {
    bg: 'bg-[var(--color-info-soft)]',
    text: 'text-[var(--color-on-info-soft)]',
    border: 'border-[var(--color-info-border)]/70',
    dot: 'bg-[var(--color-brand-blue)]',
  },
  neutral: {
    bg: 'bg-[var(--color-surface-secondary)]',
    text: 'text-[var(--color-text-secondary)]',
    border: 'border-[var(--color-border)]',
    dot: 'bg-[var(--color-text-muted)]',
  },
};

export function inferStatusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (
    ['active', 'present', 'approved', 'won', 'completed', 'verified', 'converted', 'success', 'connected', 'healthy'].includes(
      s
    )
  ) {
    return 'success';
  }
  if (
    [
      'pending',
      'late',
      'probation',
      'half day',
      'on leave',
      'expiring soon',
      'clarification requested',
      'negotiation',
      'proposal',
      'medium',
      'in progress',
      'upcoming',
    ].includes(s)
  ) {
    return 'warning';
  }
  if (['absent', 'rejected', 'lost', 'overdue', 'expired', 'failed', 'unqualified', 'high'].includes(s)) {
    return 'error';
  }
  if (['new', 'qualified', 'contacted', 'holiday', 'weekly off', 'low'].includes(s)) {
    return 'info';
  }
  return 'neutral';
}

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  showIcon?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone, showIcon = true, className = '' }) => {
  const resolvedTone = tone ?? inferStatusTone(label);
  const style = TONE_MAP[resolvedTone];

  const Icon =
    resolvedTone === 'success'
      ? CheckCircle2
      : resolvedTone === 'warning'
      ? Clock
      : resolvedTone === 'error'
      ? XCircle
      : resolvedTone === 'info'
      ? Info
      : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[11.5px] font-semibold border whitespace-nowrap ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      {showIcon && Icon ? (
        <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />
      )}
      {label}
    </span>
  );
};

/* ---------------- AVATAR ---------------- */
interface AvatarProps {
  initials?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  name?: string;
  gender?: 'Male' | 'Female' | 'Other';
  kind?: 'person' | 'company';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  initials = 'U',
  color = '#4379EE',
  size = 'md',
  name,
  gender,
  kind = 'person',
  className = '',
}) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-[11px]',
    md: 'w-9 h-9 text-[12px]',
    lg: 'w-12 h-12 text-[15px]',
    xl: 'w-16 h-16 text-[20px]',
  };
  const displayName = name || initials;
  const src =
    kind === 'company'
      ? getCompanyIconUrl(displayName)
      : getPersonAvatarUrl(displayName, gender);

  return (
    <img
      src={src}
      alt={displayName}
      title={displayName}
      className={`${sizes[size]} avatar-motion rounded-full object-cover border border-[#E5E7EB] shrink-0 select-none ${className}`}
      style={{ backgroundColor: `${color}15` }}
    />
  );
};

/* ---------------- FORM CONTROLS ---------------- */
interface FormFieldProps {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  required,
  error,
  hint,
  children,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && (
      <label className="text-[12.5px] font-semibold text-[#202224]">
        {label}
        {required && <span className="text-[#DC5252] ml-0.5">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-[11.5px] text-[#DC5252] flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        {error}
      </p>
    ) : hint ? (
      <p className="text-[11.5px] text-[#6B7280]">{hint}</p>
    ) : null}
  </div>
);

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input: React.FC<InputProps> = ({ hasError, className = '', ...props }) => (
  <input
    className={`w-full h-9 px-3 text-[13px] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] rounded-[7px] border transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-blue)]/25 ${
      hasError ? 'border-[var(--color-error-accent)] focus:border-[var(--color-error-accent)]' : 'border-[var(--color-border-input)] focus:border-[var(--color-brand-blue)]'
    } disabled:bg-[var(--color-surface)] disabled:text-[var(--color-text-disabled)] ${className}`}
    {...props}
  />
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select: React.FC<SelectProps> = ({ hasError, className = '', children, ...props }) => {
  const hasExplicitWidth = /\b(w-|max-w-|min-w-|flex-1)/.test(className);
  return (
    <div className={`relative inline-flex items-center ${hasExplicitWidth ? '' : 'w-full'}`}>
      <select
        className={`w-full h-9 pl-3 pr-9 appearance-none text-[13px] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[7px] border transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-blue)]/25 cursor-pointer ${
          hasError ? 'border-[var(--color-error-accent)]' : 'border-[var(--color-border-input)] focus:border-[var(--color-brand-blue)]'
        } disabled:bg-[var(--color-surface)] disabled:text-[var(--color-text-disabled)] ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="w-4 h-4 text-[var(--color-text-secondary)] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 shrink-0"
      />
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({ hasError, className = '', ...props }) => (
  <textarea
    className={`w-full px-3 py-2 text-[13px] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] rounded-[7px] border transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-blue)]/25 ${
      hasError ? 'border-[var(--color-error-accent)]' : 'border-[var(--color-border-input)] focus:border-[var(--color-brand-blue)]'
    } ${className}`}
    {...props}
  />
);

/* ---------------- TABS ---------------- */
export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = '' }) => {
  const layoutGroup = useId();
  return (
    <div className={`flex items-center gap-1 border-b border-[#E5E7EB] overflow-x-auto ${className}`}>
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'text-[#4379EE]'
                : 'text-[#6B7280] hover:text-[#202224]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[11px] font-semibold ${
                  active ? 'bg-[#EEF4FF] text-[#4379EE]' : 'bg-[#F1F5F9] text-[#6B7280]'
                }`}
              >
                {tab.count}
              </span>
            )}
            {active && (
              <motion.span
                layoutId={`tab-underline-${layoutGroup}`}
                transition={UNSTUCK_SPRING}
                className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#4379EE] rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

/* ---------------- PAGINATION ---------------- */
interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ page, totalItems, pageSize, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#E5E7EB] bg-white rounded-b-[10px]">
      <span className="text-[12px] text-[#6B7280]">
        Showing <strong className="text-[#202224]">{start}</strong>–<strong className="text-[#202224]">{end}</strong> of{' '}
        <strong className="text-[#202224]">{totalItems}</strong> records
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          iconLeft={<ChevronLeft className="w-3.5 h-3.5" />}
        >
          Prev
        </Button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-[6px] text-[12px] font-semibold cursor-pointer transition-colors ${
              p === page
                ? 'bg-[#4379EE] text-white'
                : 'text-[#6B7280] hover:bg-[#F8FAFC] border border-[#E5E7EB]'
            }`}
          >
            {p}
          </button>
        ))}
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          iconRight={<ChevronRight className="w-3.5 h-3.5" />}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

/* ---------------- EMPTY STATE & SKELETON ---------------- */
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-white border border-dashed border-[#D1D5DB] rounded-[10px]">
    <div className="w-11 h-11 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] mb-3">
      {icon}
    </div>
    <h3 className="text-[15px] font-semibold text-[#202224]">{title}</h3>
    <p className="text-[13px] text-[#6B7280] max-w-md mt-1 mb-4">{description}</p>
    {action}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`animate-pulse bg-[#E5E7EB]/70 rounded-[6px] ${className}`} />
);

/* ---------------- MODAL & CONFIRM DIALOG ---------------- */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay-backdrop)] backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: UNSTUCK_EASE }}
            className={`w-full ${widths[size]} bg-[var(--color-surface)] rounded-[12px] border border-[var(--color-border)] shadow-[0_20px_50px_rgba(4,9,20,0.45)] flex flex-col max-h-[90vh]`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] rounded-t-[12px]">
              <div>
                <h2 className="text-[17px] font-bold text-[#202224]">{title}</h2>
                {subtitle && <p className="text-[12.5px] text-[#6B7280] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
            {footer && (
              <div className="px-6 py-3.5 border-t border-[#E5E7EB] bg-[#F8FAFC] rounded-b-[12px] flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="sm"
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={destructive ? 'destructive' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-[13.5px] text-[#4B5563] leading-relaxed">{message}</p>
  </Modal>
);

/* ---------------- DRAWER ---------------- */
interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  widthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  widthClass = 'max-w-md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-[var(--overlay-backdrop)]"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: UNSTUCK_EASE }}
            className={`w-full ${widthClass} bg-[var(--color-surface)] h-full border-l border-[var(--color-border)] shadow-2xl flex flex-col`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              <div>
                <h2 className="text-[16px] font-bold text-[#202224]">{title}</h2>
                {subtitle && <p className="text-[12px] text-[#6B7280] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#202224] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            {footer && (
              <div className="px-5 py-3.5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
