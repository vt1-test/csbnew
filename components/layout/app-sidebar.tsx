'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/brand/logo';
import { Icon, type IconName } from '@/components/ui/icons';

const NAV: { href: string; label: string; description: string; icon: IconName }[] = [
  { href: '/dashboard', label: 'Dashboard', description: 'Your learning overview', icon: 'dashboard' },
  { href: '/courses', label: 'Courses', description: 'Browse the catalogue', icon: 'courses' },
  { href: '/certificates', label: 'Certificates', description: 'Your achievements', icon: 'award' },
  { href: '/settings', label: 'Settings', description: 'Profile and account', icon: 'settings' },
];

export function AppSidebar({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-[260px] shrink-0 border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Link href="/dashboard" aria-label="SkillForge dashboard">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Learner navigation">
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-faint">
          My learning
        </p>
        <div className="space-y-0.5">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex items-start gap-3 border-l-2 px-3 py-2.5 transition',
                  active
                    ? 'border-brand-600 bg-accent-soft text-accent-strong'
                    : 'border-transparent text-body-soft hover:bg-canvas hover:text-body',
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', active ? 'text-accent' : 'text-muted')}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-tight">{item.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-tight text-muted">
                    {item.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {isStaff && (
          <div className="mt-4 border-t border-line pt-4">
            <Link
              href="/admin"
              className="group flex items-start gap-3 border-l-2 border-transparent px-3 py-2.5 text-body-soft transition hover:bg-canvas hover:text-body"
            >
              <Icon name="shield" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-muted" />
              <span>
                <span className="block text-sm font-bold leading-tight">Admin console</span>
                <span className="mt-0.5 block text-[11px] leading-tight text-muted">
                  Courses, terms and learners
                </span>
              </span>
            </Link>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-line p-5">
        <p className="text-xs font-bold text-body">Learn. Practise. Prove it.</p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Pass all four core activities to earn a certificate.
        </p>
      </div>
    </aside>
  );
}
