import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { SettingsForm } from '@/components/settings/settings-form';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { profile } = await requireUser();

  return (
    <main className="container-page py-8 lg:py-10">
      <div className="max-w-4xl">
        <p className="eyebrow">Account</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body">Settings</h1>
        <p className="mt-2 text-sm text-muted">
          Update the details that appear on your profile and certificates.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded border border-line bg-surface p-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-extrabold text-accent">
              {(profile.full_name ?? profile.email).slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-body">{profile.email}</p>
              <p className="text-xs text-muted">Member since {formatDate(profile.created_at)}</p>
            </div>
          </div>
          <Badge variant={profile.role === 'learner' ? 'default' : 'warning'}>{profile.role}</Badge>
        </div>

        <div className="mt-6">
          <SettingsForm profile={profile} />
        </div>
      </div>
    </main>
  );
}
