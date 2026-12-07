import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { formatDate, formatDateTime, initials } from '@/lib/utils';
import { RoleSelect } from '@/components/admin/role-select';

export function UserTable({ users }: { users: Pick<Profile, 'id' | 'email' | 'full_name' | 'role' | 'created_at' | 'last_seen_at'>[] }) {
  if (users.length === 0) {
    return <p className="rounded border border-dashed border-ink-200 p-6 text-sm text-ink-500">No users yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded border border-ink-200 bg-white">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-ink-200 bg-ink-50 text-left text-[11px] uppercase tracking-wide text-ink-500">
          <tr>
            <th className="px-4 py-3 font-bold">Name</th>
            <th className="px-4 py-3 font-bold">Email</th>
            <th className="px-4 py-3 font-bold">Role</th>
            <th className="px-4 py-3 font-bold">Joined</th>
            <th className="px-4 py-3 font-bold">Last seen</th>
            <th className="px-4 py-3 font-bold"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t border-ink-100 first:border-t-0 hover:bg-ink-50/60">
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700">
                    {initials(user.full_name, user.email)}
                  </span>
                  <span className="font-bold text-ink-900">{user.full_name ?? '—'}</span>
                </div>
              </td>
              <td className="px-4 py-3.5 text-ink-600">{user.email}</td>
              <td className="px-4 py-3.5">
                <RoleSelect userId={user.id} role={user.role} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-ink-500">{formatDate(user.created_at)}</td>
              <td className="whitespace-nowrap px-4 py-3.5 text-ink-500">{formatDateTime(user.last_seen_at)}</td>
              <td className="px-4 py-3.5 text-right">
                <Link href={`/admin/users/${user.id}`} className="text-sm font-bold text-brand-700 hover:underline">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
