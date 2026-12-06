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
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Account help</p>
        <h1 className="mt-1 text-2xl font-bold">Reset password</h1>
        <p className="mt-1 text-sm text-slate-600">We will email you a secure link to choose a new password.</p>
      </div>

      {state === 'sent' ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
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
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
              {message}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={state === 'busy'}>
            {state === 'busy' ? 'Sending…' : 'Send reset link'}
          </Button>
        </>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-indigo-700 underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
