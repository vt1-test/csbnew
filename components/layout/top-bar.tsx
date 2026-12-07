import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { initials } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { SignOutButton } from '@/components/layout/sign-out';
import { Icon } from '@/components/ui/icons';

const MOBILE_NAV = [
  ['/dashboard', 'Dashboard'],
  ['/courses', 'Courses'],
  ['/certificates', 'Certificates'],
  ['/settings', 'Settings'],
] as const;

export function TopBar({ profile }: { profile: Profile }) {
  const isStaff = ['admin', 'instructor'].includes(profile.role);

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Link href="/dashboard" className="shrink-0 text-lg font-extrabold tracking-tight text-ink-900 lg:hidden">
          SkillForge
        </Link>

        <form action="/courses" role="search" className="relative ml-2 hidden min-w-0 flex-1 md:block md:max-w-xl">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
          />
          <input
            id="course-search"
            name="q"
            type="search"
            placeholder="Search for courses"
            className="w-full rounded-full border border-ink-900 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {isStaff && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded border border-ink-300 px-2.5 py-1.5 text-xs font-bold text-ink-700 transition hover:border-ink-900 hover:text-ink-900 sm:inline-flex"
            >
              <Icon name="shield" className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
          <div className="hidden text-right xl:block">
            <p className="text-sm font-bold leading-tight text-ink-900">
              {profile.full_name ?? profile.email}
            </p>
            <p className="text-[11px] capitalize leading-tight text-ink-500">{profile.role}</p>
          </div>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-extrabold text-brand-700"
            aria-hidden="true"
          >
            {initials(profile.full_name, profile.email)}
          </span>
          <SignOutButton className="px-2 text-xs" />
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-ink-100 px-3 py-1.5 lg:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold text-ink-600 transition hover:text-brand-700"
          >
            {label}
          </Link>
        ))}
        {isStaff && (
          <Link
            href="/admin"
            className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold text-brand-700"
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
