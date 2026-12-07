import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-ink-100 text-ink-700',
  success: 'bg-emerald-50 text-emerald-800',
  warning: 'bg-deal text-[#3d3c0a]',
  danger: 'bg-red-50 text-red-700',
  info: 'bg-brand-50 text-brand-800',
  outline: 'border border-ink-300 bg-white text-ink-700',
};

export function Badge({
  className,
  variant = 'default',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof variants }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-2 py-0.5 text-xs font-bold',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
