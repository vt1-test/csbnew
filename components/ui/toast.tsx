'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info';

const styles: Record<ToastVariant, string> = {
  success: 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200',
  error: 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950 text-rose-900 dark:text-rose-200',
  info: 'border-accent-line bg-accent-soft text-accent-strong',
};

export function Toast({
  message,
  variant = 'info',
  onClose,
  autoDismiss = 5000,
}: {
  message: string | null;
  variant?: ToastVariant;
  onClose?: () => void;
  autoDismiss?: number;
}) {
  useEffect(() => {
    if (!message || !onClose) return;
    const timer = window.setTimeout(onClose, autoDismiss);
    return () => window.clearTimeout(timer);
  }, [message, autoDismiss, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      className={cn(
        'flex items-start justify-between gap-3 rounded border px-4 py-3 text-sm shadow-soft',
        styles[variant],
      )}
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold underline underline-offset-2"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
