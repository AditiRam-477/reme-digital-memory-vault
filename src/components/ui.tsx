import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import type { CapsuleStatus } from '@/types';

// ===== Status Badge =====
export function StatusBadge({ status }: { status: CapsuleStatus }) {
  const styles: Record<CapsuleStatus, string> = {
    locked: 'bg-slate-700/50 text-slate-300 border-slate-500/30',
    ready: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40 animate-pulse-glow',
    opened: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  };
  const labels: Record<CapsuleStatus, string> = {
    locked: 'LOCKED',
    ready: 'READY',
    opened: 'OPENED',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wider ${styles[status]}`}
    >
      {status === 'locked' && <Lock className="h-3 w-3" />}
      {labels[status]}
    </span>
  );
}

// ===== Glass Card =====
export function GlassCard({
  children,
  className = '',
  onClick,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl ${hover ? 'transition-all duration-300 hover:border-indigo-400/30 hover:bg-navy-700/60 hover:scale-[1.02] cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

// ===== Button =====
export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  const variants = {
    primary:
      'bg-gradient-to-r from-indigo-500 to-violet-500 text-white hover:from-indigo-400 hover:to-violet-400 shadow-lg shadow-indigo-500/25',
    secondary: 'glass-light text-slate-200 hover:bg-navy-600/60 border border-indigo-400/20',
    ghost: 'text-slate-400 hover:text-white hover:bg-white/5',
    danger: 'bg-red-500/20 text-red-300 border border-red-400/30 hover:bg-red-500/30',
  };
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

// ===== Input =====
export function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  maxLength,
}: {
  label?: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
          {required && <span className="ml-1 text-indigo-400">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
      />
    </div>
  );
}

// ===== TextArea =====
export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  rows = 4,
  maxLength,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
          {required && <span className="ml-1 text-indigo-400">*</span>}
        </label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        rows={rows}
        maxLength={maxLength}
        className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20 resize-none"
      />
    </div>
  );
}

// ===== Select =====
export function Select({
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
}) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
          {required && <span className="ml-1 text-indigo-400">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
      >
        <option value="" className="bg-navy-800">Select...</option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-navy-800">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

// ===== Aurora Background =====
export function AuroraBackground() {
  return (
    <div className="aurora-bg">
      <div className="aurora-blob aurora-1" />
      <div className="aurora-blob aurora-2" />
      <div className="aurora-blob aurora-3" />
    </div>
  );
}

// ===== Empty State =====
export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: typeof Lock;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 rounded-2xl glass p-6">
        <Icon className="h-10 w-10 text-indigo-400" />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-slate-200">{title}</h3>
      <p className="mb-6 max-w-sm text-slate-400">{message}</p>
      {action}
    </div>
  );
}

// ===== Mood Selector =====
export function MoodSelector({
  value,
  onChange,
  moods,
  moodEmojis,
}: {
  value: string;
  onChange: (v: string) => void;
  moods: string[];
  moodEmojis: Record<string, string>;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">Mood</label>
      <div className="flex flex-wrap gap-2">
        {moods.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-all ${
              value === m
                ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                : 'border-indigo-400/10 bg-navy-900/40 text-slate-400 hover:border-indigo-400/25 hover:text-slate-200'
            }`}
          >
            <span>{moodEmojis[m]}</span>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
