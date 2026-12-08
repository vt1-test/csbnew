import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { UserTable } from '@/components/admin/user-table';
import type { Profile } from '@/lib/types';

export const metadata: Metadata = { title: 'Manage users' };
export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const { supabase } = await requireAdmin();

  const { data: users, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="eyebrow">People</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body">Users</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Change a learner&apos;s role or open their profile to review progress. Role changes are
          written to the audit log, and the last administrator cannot be demoted.
        </p>
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
        {users?.length ?? 0} {(users?.length ?? 0) === 1 ? 'profile' : 'profiles'}
      </p>

      {error ? (
        <p className="mt-4 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950 p-4 text-sm text-rose-700">
          {error.message}
        </p>
      ) : (
        <div className="mt-3">
          <UserTable
            users={(users ?? []) as Pick<
              Profile,
              'id' | 'email' | 'full_name' | 'role' | 'created_at' | 'last_seen_at'
            >[]}
          />
        </div>
      )}
    </main>
  );
}
