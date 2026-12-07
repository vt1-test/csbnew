import { cn } from '@/lib/utils';

export function Logo({
  className,
  inverse = false,
  compact = false,
}: {
  className?: string;
  inverse?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="4" fill="#a435f0" />
        <rect x="7" y="17" width="3" height="7" rx="0.5" fill="#ffffff" fillOpacity="0.55" />
        <rect x="12.5" y="13" width="3" height="11" rx="0.5" fill="#ffffff" fillOpacity="0.75" />
        <rect x="18" y="9" width="3" height="15" rx="0.5" fill="#ffffff" />
        <path d="M25.2 7.5 26.4 10l2.5 1.2-2.5 1.2-1.2 2.5-1.2-2.5L21.5 11l2.5-1.1 1.2-2.4Z" fill="#eceb98" />
      </svg>
      {!compact && (
        <span
          className={cn(
            'text-[22px] font-extrabold leading-none tracking-tight',
            inverse ? 'text-white' : 'text-ink-900',
          )}
        >
          SkillForge
        </span>
      )}
    </span>
  );
}
