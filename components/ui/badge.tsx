import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-subtle text-body-soft',
  success: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300',
  warning: 'bg-deal text-[#3d3c0a]',
  danger: 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300',
  info: 'bg-accent-soft text-accent-strong',
  outline: 'border border-line-strong bg-surface text-body-soft',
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
