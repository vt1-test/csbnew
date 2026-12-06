'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { safeNext } from '@/lib/utils';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));
  const queryError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(
    queryError === 'auth'
      ? 'That sign-in link is invalid or has expired. Please try again.'
      : queryError === 'profile'
        ? 'Your profile could not be loaded. Contact an administrator.'
        : null,
  );
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const { error: signInError } = await createClient().auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setBusy(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  const google = async () => {
    setBusy(true);
    setError(null);
    const { error: oauthError } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Welcome back</p>
        <h1 className="mt-1 text-2xl font-bold">Sign in to SkillForge</h1>
        <p className="mt-1 text-sm text-slate-600">Continue your course and track your progress.</p>
      </div>

      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </Field>

      <Field label="Password" htmlFor="password">
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </Field>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </Button>

      <Button type="button" variant="secondary" className="w-full" onClick={google} disabled={busy}>
        Continue with Google
      </Button>

      <p className="text-center text-sm text-slate-600">
        <Link href="/forgot-password" className="font-medium text-indigo-700 underline underline-offset-2">
          Forgot password?
        </Link>
        <span className="mx-1 text-slate-300">·</span>
        <Link href="/register" className="font-medium text-indigo-700 underline underline-offset-2">
          Create account
        </Link>
      </p>
    </form>
  );
}
