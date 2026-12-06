'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';

const NAV = [
  { href: '/admin', label: 'Overview', adminOnly: false },
  { href: '/admin/courses', label: 'Courses', adminOnly: false },
  { href: '/admin/users', label: 'Users', adminOnly: true },
  { href: '/admin/settings', label: 'Settings', adminOnly: false },
];

export function AdminSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const nav = NAV.filter((item) => !item.adminOnly || role === 'admin');

  const isActive = (href: string) =>
    href === '/admin' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-60 shrink-0 border-r border-slate-800 bg-slate-900 lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-slate-800 px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-sm font-black text-slate-950">
            SF
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-tight text-white">SkillForge</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Admin
            </span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin navigation">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={cn(
              'block rounded-lg px-3 py-2 text-sm font-medium transition',
              isActive(item.href)
                ? 'bg-slate-800 text-white'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <Link
          href="/dashboard"
          className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          ← Learner dashboard
        </Link>
      </div>
    </aside>
  );
}
