import Link from 'next/link';
import { Logo } from '@/components/brand/logo';

const COLUMNS = [
  {
    title: 'Learn',
    links: [
      ['/courses', 'Browse courses'],
      ['/dashboard', 'My learning'],
      ['/certificates', 'Certificates'],
      ['/settings', 'Account settings'],
    ],
  },
  {
    title: 'Product',
    links: [
      ['/#formats', 'Practice formats'],
      ['/#how-it-works', 'How it works'],
      ['/#certificates', 'Verification'],
      ['/#courses', 'Featured courses'],
    ],
  },
  {
    title: 'Account',
    links: [
      ['/login', 'Sign in'],
      ['/register', 'Create account'],
      ['/forgot-password', 'Reset password'],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-ink-900 text-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:py-16">
        <div>
          <Link href="/" aria-label="SkillForge home">
            <Logo inverse />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            One glossary, six ways to practise, and a certificate anyone can verify.
          </p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-brand-300">
            Learn. Practise. Prove it.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-bold text-white">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/65 transition hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SkillForge. Original course content.</p>
          <p>Built with Next.js and Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
