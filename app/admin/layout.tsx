import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { SignOutButton } from '@/components/layout/sign-out';
import { initials } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaff();
  const nav: { href: string; label: string }[] = [
    { href: '/admin', label: 'Overview' },
    { href: '/admin/courses', label: 'Courses' },
  ];
  if (profile.role === 'admin') nav.push({ href: '/admin/users', label: 'Users' });
  nav.push({ href: '/admin/settings', label: 'Settings' });

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <AdminSidebar role={profile.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Link href="/admin" className="text-sm font-extrabold tracking-tight text-slate-900 lg:hidden">
              SkillForge Admin
            </Link>
            <span className="hidden rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white lg:inline-flex">
              {profile.role === 'admin' ? 'Administrator' : 'Instructor'}
            </span>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-slate-900">
                  {profile.full_name ?? profile.email}
                </p>
                <p className="text-xs text-slate-500">{profile.email}</p>
              </div>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-amber-400"
                aria-hidden="true"
              >
                {initials(profile.full_name, profile.email)}
              </span>
              <Link
                href="/dashboard"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Learner view
              </Link>
              <SignOutButton />
            </div>
          </div>

          <nav
            className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden"
            aria-label="Admin mobile navigation"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
