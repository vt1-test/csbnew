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
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Update the details that appear on your profile and certificates.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{profile.email}</p>
          <p className="text-xs text-slate-500">
            Member since {formatDate(profile.created_at)}
          </p>
        </div>
        <Badge variant={profile.role === 'learner' ? 'default' : 'warning'}>
          {profile.role}
        </Badge>
      </div>

      <div className="mt-6">
        <SettingsForm profile={profile} />
      </div>
    </main>
  );
}
