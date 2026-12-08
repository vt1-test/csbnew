import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon } from '@/components/ui/icons';

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,1fr)_480px] xl:grid-cols-[minmax(0,1fr)_560px]">
      <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-4 self-stretch">
          <Link href="/" aria-label="SkillForge home">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center py-10">{children}</main>
        <p className="text-center text-xs text-muted">
          © {new Date().getFullYear()} SkillForge · Learn. Practise. Prove it.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden border-line bg-ink-900 p-10 text-white lg:flex lg:flex-col lg:justify-between lg:border-l xl:p-14">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[28px] border-brand-600/40"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-16 h-64 w-64 rotate-12 bg-brand-600/10"
        />

        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-300">
            Interactive vocabulary training
          </p>
          <p className="mt-6 max-w-sm text-3xl font-extrabold leading-tight tracking-tight">
            One glossary. Six ways to practise. A certificate that verifies.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
            Every activity is generated from the same course vocabulary, so your score means
            something wherever you practise.
          </p>
        </div>

        <ul className="relative mt-10 space-y-4">
          {[
            ['courses', 'Flash cards, quiz, matching, crossword and more'],
            ['dashboard', 'Best scores and course progress saved automatically'],
            ['award', 'Public certificate verification and PDF download'],
          ].map(([icon, label]) => (
            <li key={label} className="flex items-center gap-3 text-sm text-white/80">
              <span className="flex h-9 w-9 items-center justify-center rounded bg-white/10 text-brand-300">
                <Icon name={icon as 'courses' | 'dashboard' | 'award'} className="h-5 w-5" />
              </span>
              {label}
            </li>
          ))}
        </ul>

        <p className="relative text-xs text-white/45">
          SkillForge records only your best score, completion, and certificate details.
        </p>
      </aside>
    </div>
  );
}
