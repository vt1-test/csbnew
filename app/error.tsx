'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
      <ThemeToggle className="fixed right-4 top-4" />
      <p className="text-sm font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">Something went wrong</p>
      <h1 className="mt-2 text-3xl font-bold">We could not load this page</h1>
      <p className="mt-3 text-muted">Try again. If the problem continues, contact your administrator.</p>
      <Button className="mt-6" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
