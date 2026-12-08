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
      <div className="w-full max-w-[400px] rounded border border-line bg-surface p-7 text-center sm:p-8">
        <p className="eyebrow text-emerald-700 dark:text-emerald-300">Almost there</p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight text-body">
          Check your inbox
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          We sent a confirmation link to <strong className="text-body">{form.email}</strong>. Open it
          to activate your account, then sign in.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-[400px] space-y-4 rounded border border-line bg-surface p-7 sm:p-8"
    >
      <div>
        <p className="eyebrow">Get started</p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight text-body">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Free access to every published course.
        </p>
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
        <p className="rounded border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-muted">
        Already registered?{' '}
        <Link href="/login" className="font-semibold text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
