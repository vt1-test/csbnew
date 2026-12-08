'use client';

import { useLayoutEffect, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark';

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
}

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  // Re-apply after the inline head script and after React's dev remount.
  useLayoutEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem('theme');
    } catch {
      // Storage can be unavailable in private or restricted contexts.
    }

    const initial: Theme =
      stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)
        ? 'dark'
        : 'light';

    applyTheme(initial);
    setTheme(initial);
    setReady(true);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      // The theme still applies for this page view.
    }
  }

  const isDark = ready && theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      aria-pressed={ready ? isDark : undefined}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-line text-body-soft transition hover:bg-canvas hover:text-body',
        className,
      )}
    >
      <Icon name={isDark ? 'sun' : 'moon'} className="h-4 w-4" />
    </button>
  );
}
