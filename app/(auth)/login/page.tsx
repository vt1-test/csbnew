import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="h-[520px] w-full max-w-[400px] animate-pulse rounded border border-ink-200 bg-ink-50" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
