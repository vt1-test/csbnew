'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('busy');
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    });

    if (error) {
      setState('error');
      setMessage(error.message);
    } else {
      setState('sent');
    }
  };

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-[400px] space-y-5 rounded border border-line bg-surface p-7 sm:p-8"
    >
      <div>
        <p className="eyebrow">Account help</p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight text-body">
          Reset password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We will email you a secure link to choose a new password.
        </p>
      </div>

      {state === 'sent' ? (
        <p className="rounded border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950 px-3 py-2 text-sm text-emerald-900 dark:text-emerald-200" role="status">
          If an account exists for <strong>{email}</strong>, a reset link is on its way.
        </p>
      ) : (
        <>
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
          {state === 'error' && (
            <p className="rounded border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">
              {message}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={state === 'busy'}>
            {state === 'busy' ? 'Sending…' : 'Send reset link'}
          </Button>
        </>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="font-semibold text-accent hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
