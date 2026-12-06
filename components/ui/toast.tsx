'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info';

const styles: Record<ToastVariant, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900',
  info: 'border-indigo-200 bg-indigo-50 text-indigo-900',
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
        'flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm',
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
