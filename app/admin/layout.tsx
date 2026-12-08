import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { SignOutButton } from '@/components/layout/sign-out';
import { ThemeToggle } from '@/components/theme/theme-toggle';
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
  nav.push({ href: '/dashboard', label: 'Learner view' });

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <AdminSidebar role={profile.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-surface">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Link href="/admin" className="text-sm font-extrabold tracking-tight text-body lg:hidden">
              SkillForge Admin
            </Link>
            <span className="hidden rounded bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent lg:inline-flex">
              {profile.role === 'admin' ? 'Administrator' : 'Instructor'}
            </span>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold leading-tight text-body">
                  {profile.full_name ?? profile.email}
                </p>
                <p className="text-[11px] leading-tight text-muted">{profile.email}</p>
              </div>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-sm font-extrabold text-accent"
                aria-hidden="true"
              >
                {initials(profile.full_name, profile.email)}
              </span>
              <Link
                href="/dashboard"
                className="hidden rounded border border-line-strong px-3 py-1.5 text-xs font-bold text-body-soft transition hover:border-body hover:text-body sm:inline-flex"
              >
                Learner view
              </Link>
              <SignOutButton className="px-2 text-xs" />
            </div>
          </div>

          <nav
            className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden"
            aria-label="Admin mobile navigation"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap px-3 py-1.5 text-sm font-semibold text-muted transition hover:text-accent"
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
