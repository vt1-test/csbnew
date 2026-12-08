import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { initials } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { SignOutButton } from '@/components/layout/sign-out';
import { Icon } from '@/components/ui/icons';
import { ThemeToggle } from '@/components/theme/theme-toggle';

const MOBILE_NAV = [
  ['/dashboard', 'Dashboard'],
  ['/courses', 'Courses'],
  ['/certificates', 'Certificates'],
  ['/settings', 'Settings'],
] as const;

export function TopBar({ profile }: { profile: Profile }) {
  const isStaff = ['admin', 'instructor'].includes(profile.role);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Link href="/dashboard" className="shrink-0 text-lg font-extrabold tracking-tight text-body lg:hidden">
          SkillForge
        </Link>

        <form action="/courses" role="search" className="relative ml-2 hidden min-w-0 flex-1 md:block md:max-w-xl">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            id="course-search"
            name="q"
            type="search"
            placeholder="Search for courses"
            className="w-full rounded-full border border-body bg-surface py-2.5 pl-10 pr-4 text-sm text-body placeholder:text-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-accent-ring"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {isStaff && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded border border-line-strong px-2.5 py-1.5 text-xs font-bold text-body-soft transition hover:border-body hover:text-body sm:inline-flex"
            >
              <Icon name="shield" className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
          <div className="hidden text-right xl:block">
            <p className="text-sm font-bold leading-tight text-body">
              {profile.full_name ?? profile.email}
            </p>
            <p className="text-[11px] capitalize leading-tight text-muted">{profile.role}</p>
          </div>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-extrabold text-accent"
            aria-hidden="true"
          >
            {initials(profile.full_name, profile.email)}
          </span>
          <SignOutButton className="px-2 text-xs" />
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:text-accent"
          >
            {label}
          </Link>
        ))}
        {isStaff && (
          <Link
            href="/admin"
            className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold text-accent"
          >
            Admin
          </Link>
        )}
      </nav>

      <span className="sr-only">
        Signed in as {profile.full_name ?? profile.email}, role {profile.role}
      </span>
      <Badge className="sr-only">{profile.role}</Badge>
    </header>
  );
}
