import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { initials } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { SignOutButton } from '@/components/layout/sign-out';

const MOBILE_NAV = [
  ['/dashboard', 'Dashboard'],
  ['/courses', 'Courses'],
  ['/certificates', 'Certificates'],
  ['/settings', 'Settings'],
] as const;

export function TopBar({ profile }: { profile: Profile }) {
  const isStaff = ['admin', 'instructor'].includes(profile.role);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
        <Link href="/dashboard" className="text-lg font-extrabold tracking-tight text-slate-900 lg:hidden">
          SkillForge
        </Link>

        <div className="ml-auto flex items-center gap-3">
          {isStaff && (
            <Link
              href="/admin"
              className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200 sm:inline-flex"
            >
              Admin
            </Link>
          )}
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold leading-tight text-slate-900">
              {profile.full_name ?? profile.email}
            </p>
            <p className="text-xs capitalize text-slate-500">{profile.role}</p>
          </div>
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700"
            aria-hidden="true"
          >
            {initials(profile.full_name, profile.email)}
          </span>
          <SignOutButton />
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {label}
          </Link>
        ))}
        {isStaff && (
          <Link
            href="/admin"
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-amber-700 hover:bg-amber-50"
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
