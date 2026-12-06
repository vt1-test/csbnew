import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { formatDate, formatDateTime, initials } from '@/lib/utils';
import { RoleSelect } from '@/components/admin/role-select';

export function UserTable({ users }: { users: Pick<Profile, 'id' | 'email' | 'full_name' | 'role' | 'created_at' | 'last_seen_at'>[] }) {
  if (users.length === 0) {
    return <p className="rounded-xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">No users yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="p-3 font-semibold">Name</th>
            <th className="p-3 font-semibold">Email</th>
            <th className="p-3 font-semibold">Role</th>
            <th className="p-3 font-semibold">Joined</th>
            <th className="p-3 font-semibold">Last seen</th>
            <th className="p-3 font-semibold"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t border-slate-100">
              <td className="p-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {initials(user.full_name, user.email)}
                  </span>
                  <span className="font-medium text-slate-800">{user.full_name ?? '—'}</span>
                </div>
              </td>
              <td className="p-3 text-slate-600">{user.email}</td>
              <td className="p-3">
                <RoleSelect userId={user.id} role={user.role} />
              </td>
              <td className="p-3 text-slate-500">{formatDate(user.created_at)}</td>
              <td className="p-3 text-slate-500">{formatDateTime(user.last_seen_at)}</td>
              <td className="p-3 text-right">
                <Link href={`/admin/users/${user.id}`} className="text-sm font-semibold text-indigo-700 hover:underline">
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
