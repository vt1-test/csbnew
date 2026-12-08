'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import { Logo } from '@/components/brand/logo';
import { Icon, type IconName } from '@/components/ui/icons';

const NAV: { href: string; label: string; adminOnly: boolean; icon: IconName }[] = [
  { href: '/admin', label: 'Overview', adminOnly: false, icon: 'dashboard' },
  { href: '/admin/courses', label: 'Courses', adminOnly: false, icon: 'courses' },
  { href: '/admin/users', label: 'Users', adminOnly: true, icon: 'users' },
  { href: '/admin/settings', label: 'Settings', adminOnly: false, icon: 'settings' },
];

export function AdminSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const nav = NAV.filter((item) => !item.adminOnly || role === 'admin');

  const isActive = (href: string) =>
    href === '/admin' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-[240px] shrink-0 border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Link href="/admin" aria-label="SkillForge admin">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-faint">
          Staff console
        </p>
        <div className="space-y-0.5">
          {nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm font-bold transition',
                  active
                    ? 'border-brand-600 bg-accent-soft text-accent-strong'
                    : 'border-transparent text-body-soft hover:bg-canvas hover:text-body',
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn('h-[18px] w-[18px]', active ? 'text-accent' : 'text-muted')}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-muted transition hover:text-accent"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-180" />
          Learner dashboard
        </Link>
      </div>
    </aside>
  );
}
