'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';
import type { Profile } from '@/lib/types';

export function SettingsForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: profile.full_name ?? '',
    organisation: profile.organisation ?? '',
    avatar_url: profile.avatar_url ?? '',
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileBusy(true);
    setToast(null);

    const { error } = await createClient()
      .from('profiles')
      .update({
        full_name: form.full_name.trim() || null,
        organisation: form.organisation.trim() || null,
        avatar_url: form.avatar_url.trim() || null,
      })
      .eq('id', profile.id);

    setProfileBusy(false);

    if (error) {
      setToast({ message: error.message, variant: 'error' });
      return;
    }

    setToast({ message: 'Profile updated.', variant: 'success' });
    router.refresh();
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setToast(null);

    if (password.length < 8) {
      setToast({ message: 'Use at least 8 characters.', variant: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      setToast({ message: 'Passwords do not match.', variant: 'error' });
      return;
    }

    setPasswordBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setPasswordBusy(false);

    if (error) {
      setToast({ message: error.message, variant: 'error' });
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setToast({ message: 'Password updated.', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      {toast && (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      )}

      <form onSubmit={saveProfile} className="rounded border border-ink-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900">Profile</h2>
          <p className="mt-1 text-sm text-ink-600">This name appears on your certificates.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="full_name" className="sm:col-span-2">
            <Input
              id="full_name"
              value={form.full_name}
              onChange={(event) => setForm({ ...form, full_name: event.target.value })}
              placeholder="Alex Morgan"
            />
          </Field>
          <Field label="Organisation" htmlFor="organisation">
            <Input
              id="organisation"
              value={form.organisation}
              onChange={(event) => setForm({ ...form, organisation: event.target.value })}
              placeholder="Company or school"
            />
          </Field>
          <Field label="Avatar URL" htmlFor="avatar_url" hint="Optional. Use an https image URL.">
            <Input
              id="avatar_url"
              type="url"
              value={form.avatar_url}
              onChange={(event) => setForm({ ...form, avatar_url: event.target.value })}
              placeholder="https://…"
            />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={profileBusy}>
              {profileBusy ? 'Saving…' : 'Save profile'}
            </Button>
          </div>
        </div>
      </form>

      <form onSubmit={savePassword} className="rounded border border-ink-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900">Password</h2>
          <p className="mt-1 text-sm text-ink-600">Use at least 8 characters.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New password" htmlFor="new_password">
            <Input
              id="new_password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm_password">
            <Input
              id="confirm_password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
            />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" disabled={passwordBusy || !password}>
              {passwordBusy ? 'Updating…' : 'Update password'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
