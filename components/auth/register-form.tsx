'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    const { data, error: signUpError } = await createClient().auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setBusy(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push('/dashboard');
      router.refresh();
      return;
    }

    setSent(true);
  };

  if (sent) {
    return (
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">Almost there</p>
        <h1 className="mt-1 text-2xl font-bold">Check your inbox</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          We sent a confirmation link to <strong>{form.email}</strong>. Open it to activate your
          account, then sign in.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Get started</p>
        <h1 className="mt-1 text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">Free access to every published course.</p>
      </div>

      <Field label="Full name" htmlFor="name">
        <Input
          id="name"
          autoComplete="name"
          placeholder="Alex Morgan"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          required
        />
      </Field>

      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          required
        />
      </Field>

      <Field label="Password" htmlFor="password" hint="At least 8 characters.">
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
          required
        />
      </Field>

      <Field label="Confirm password" htmlFor="confirm">
        <Input
          id="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={form.confirm}
          onChange={(event) => setForm({ ...form, confirm: event.target.value })}
          required
        />
      </Field>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already registered?{' '}
        <Link href="/login" className="font-medium text-indigo-700 underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </form>
  );
}
