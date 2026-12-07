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
    <aside className="hidden w-[260px] shrink-0 border-r border-ink-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-ink-200 px-5">
        <Link href="/dashboard" aria-label="SkillForge dashboard">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Learner navigation">
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">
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
                    ? 'border-brand-600 bg-brand-50 text-brand-800'
                    : 'border-transparent text-ink-700 hover:bg-ink-50 hover:text-ink-900',
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', active ? 'text-brand-700' : 'text-ink-500')}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-tight">{item.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-tight text-ink-500">
                    {item.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {isStaff && (
          <div className="mt-4 border-t border-ink-100 pt-4">
            <Link
              href="/admin"
              className="group flex items-start gap-3 border-l-2 border-transparent px-3 py-2.5 text-ink-700 transition hover:bg-ink-50 hover:text-ink-900"
            >
              <Icon name="shield" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-500" />
              <span>
                <span className="block text-sm font-bold leading-tight">Admin console</span>
                <span className="mt-0.5 block text-[11px] leading-tight text-ink-500">
                  Courses, terms and learners
                </span>
              </span>
            </Link>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-ink-200 p-5">
        <p className="text-xs font-bold text-ink-900">Learn. Practise. Prove it.</p>
        <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
          Pass all four core activities to earn a certificate.
        </p>
      </div>
    </aside>
  );
}
