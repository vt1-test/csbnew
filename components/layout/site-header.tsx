import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" aria-label="SkillForge home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Public navigation">
          {[
            ['/#formats', 'Formats'],
            ['/#courses', 'Courses'],
            ['/#how-it-works', 'How it works'],
            ['/#certificates', 'Certificates'],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="px-3 py-2 text-sm font-medium text-body-soft transition hover:text-accent"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden px-3 py-2 text-sm font-semibold text-body transition hover:text-accent sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
