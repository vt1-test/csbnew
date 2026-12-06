'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', description: 'Your learning overview' },
  { href: '/courses', label: 'Courses', description: 'Browse the catalogue' },
  { href: '/certificates', label: 'Certificates', description: 'Your achievements' },
  { href: '/settings', label: 'Settings', description: 'Profile and account' },
];

export function AppSidebar({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-slate-100 px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-black text-white">
            SF
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">SkillForge</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Learner navigation">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={cn(
              'group block rounded-xl px-3 py-2.5 transition',
              isActive(item.href)
                ? 'bg-indigo-50 text-indigo-800'
                : 'text-slate-700 hover:bg-slate-50',
            )}
          >
            <span className="block text-sm font-semibold">{item.label}</span>
            <span className="block text-xs text-slate-500">{item.description}</span>
          </Link>
        ))}
      </nav>

      {isStaff && (
        <div className="px-3 pb-3">
          <Link
            href="/admin"
            className="block rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            Admin console
            <span className="mt-0.5 block text-xs font-normal text-amber-700">
              Courses, terms and learners
            </span>
          </Link>
        </div>
      )}

      <div className="border-t border-slate-100 p-5 text-xs leading-relaxed text-slate-500">
        <p className="font-semibold text-slate-700">Learn. Practise. Prove it.</p>
        <p className="mt-1">Pass all four core activities to earn a certificate.</p>
      </div>
    </aside>
  );
}
