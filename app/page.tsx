import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CourseThumb } from '@/components/courses/course-thumb';
import { LearningPreview } from '@/components/marketing/learning-preview';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icons';

export const dynamic = 'force-dynamic';

const FORMATS = [
  {
    title: 'Glossary',
    description: 'Read every term and definition first. The source material for everything else.',
    optional: true,
  },
  {
    title: 'Flash Cards',
    description: 'Flip each card, mark what you know, and build recall one term at a time.',
  },
  {
    title: 'Quiz',
    description: 'Ten auto-generated multiple-choice questions drawn from the course glossary.',
  },
  {
    title: 'Matching',
    description: 'Pair eight terms with their definitions. Every miss lowers your score.',
  },
  {
    title: 'Crossword',
    description: 'A real crossword built from the vocabulary, with clues from the definitions.',
  },
  {
    title: 'Adventure',
    description: 'Answer correctly to damage enemies. Bonus practice that does not block a certificate.',
    optional: true,
  },
];

const FACTS = [
  ['6', 'practice formats'],
  ['4', 'core activities'],
  ['1', 'shared glossary'],
  ['Free', 'account to start'],
];

const STEPS = [
  ['01', 'Open a course', 'Review the glossary and see exactly which activities count toward your certificate.'],
  ['02', 'Practise six ways', 'Flash cards, quiz, matching, crossword, glossary and adventure all use the same terms.'],
  ['03', 'Earn and verify', 'Pass the four core activities to issue a certificate with a public verification code.'],
];

type FeaturedCourse = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  pass_mark: number;
};

export default async function LandingPage() {
  let signedIn = false;
  let featured: FeaturedCourse[] = [];

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);

    const { data } = await supabase
      .from('courses')
      .select('id, title, slug, description, pass_mark')
      .eq('status', 'published')
      .order('title')
      .limit(3);

    featured = (data ?? []) as FeaturedCourse[];
  } catch {
    // The landing page remains usable if Supabase is not configured yet.
  }

  // Redirect outside the try block: redirect() works by throwing.
  if (signedIn) redirect('/dashboard');

  return (
    <>
      <SiteHeader />

      <main>
        <section className="border-b border-ink-200 bg-white">
          <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
            <div>
              <p className="eyebrow">Interactive vocabulary training</p>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl xl:text-6xl">
                Learn the vocabulary.
                <span className="mt-1 block text-brand-600">Prove you know it.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
                Six practice formats generated from one glossary, with progress tracking and a
                certificate employers can verify. No filler — just the terms you need to own.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="rounded bg-brand-600 px-6 py-3 text-base font-bold text-white transition hover:bg-brand-700"
                >
                  Get started
                </Link>
                <Link
                  href="#how-it-works"
                  className="rounded border border-ink-900 bg-white px-6 py-3 text-base font-bold text-ink-900 transition hover:bg-ink-50"
                >
                  See how it works
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-600">
                {['Free to create an account', 'Self-paced', 'Verifiable certificate'].map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <Icon name="check" className="h-4 w-4 text-brand-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <LearningPreview courseTitle={featured[0]?.title ?? 'Workplace Communication'} />
          </div>
        </section>

        <section aria-label="SkillForge at a glance" className="border-b border-ink-200 bg-ink-50">
          <div className="container-page grid grid-cols-2 divide-ink-200 sm:grid-cols-4 sm:divide-x">
            {FACTS.map(([value, label]) => (
              <div key={label} className="flex items-baseline gap-2 px-2 py-5 sm:justify-center sm:px-6">
                <span className="text-2xl font-extrabold tabular-nums text-ink-900">{value}</span>
                <span className="text-sm text-ink-500">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="formats" className="scroll-mt-20 bg-white">
          <div className="container-page py-14 lg:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">Practice formats</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                Six ways to practise one glossary
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-600">
                Meet the same terms in different formats instead of memorising one screen. Four core
                activities count toward your certificate; glossary and adventure are bonus practice.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FORMATS.map((format, index) => (
                <article
                  key={format.title}
                  className="group overflow-hidden rounded border border-ink-200 bg-white transition hover:shadow-soft"
                >
                  <CourseThumb
                    title={format.title}
                    index={index}
                    className="aspect-[16/7] border-b border-ink-200"
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-extrabold tracking-tight text-ink-900">
                        {format.title}
                      </h3>
                      <Badge variant={format.optional ? 'outline' : 'info'}>
                        {format.optional ? 'Bonus' : 'Core'}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600">{format.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {featured.length > 0 && (
          <section id="courses" className="scroll-mt-20 border-y border-ink-200 bg-ink-50">
            <div className="container-page py-14 lg:py-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="eyebrow">Course catalogue</p>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                    Start with a course
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-ink-600">
                    Every course pairs a glossary with the full set of practice formats. Sign in to
                    open one and start tracking progress.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800"
                >
                  View all courses
                </Link>
              </div>

              <div
                className={
                  featured.length === 1
                    ? 'mt-8'
                    : 'mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3'
                }
              >
                {featured.map((course) => (
                  <Link
                    key={course.id}
                    href={`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
                    className={
                      featured.length === 1
                        ? 'group grid overflow-hidden rounded border border-ink-200 bg-white transition hover:shadow-soft focus-visible:shadow-soft md:grid-cols-[1.1fr_1fr]'
                        : 'group flex flex-col overflow-hidden rounded border border-ink-200 bg-white transition hover:shadow-soft focus-visible:shadow-soft'
                    }
                  >
                    <CourseThumb
                      title={course.title}
                      className={
                        featured.length === 1
                          ? 'aspect-video border-b border-ink-200 md:aspect-auto md:min-h-[300px] md:border-b-0 md:border-r'
                          : 'aspect-video border-b border-ink-200'
                      }
                    />
                    <div className="flex flex-1 flex-col p-5 lg:p-6">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                        Featured course
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold leading-snug tracking-tight text-ink-900 group-hover:text-brand-700">
                        {course.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-600">
                        {course.description ?? 'Open the course to review its glossary and activities.'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-ink-500">
                        <span>6 activities</span>
                        <span>Pass mark {course.pass_mark}%</span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-800">
                          <Icon name="shield" className="h-4 w-4" />
                          Certificate
                        </span>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3">
                        <span className="text-xs text-ink-500">Self-paced · Start any time</span>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-brand-700">
                          View course
                          <Icon name="arrow" className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="how-it-works" className="scroll-mt-20 bg-white">
          <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:py-20">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                From first term to verified certificate
              </h2>
              <div className="mt-8 space-y-6">
                {STEPS.map(([number, title, description]) => (
                  <div key={number} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-brand-50 text-sm font-extrabold text-brand-700">
                      {number}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-ink-900">{title}</h3>
                      <p className="mt-1 max-w-md text-sm leading-relaxed text-ink-600">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded border border-ink-200 bg-white shadow-soft">
                <div className="h-2 bg-brand-600" />
                <div className="p-7 sm:p-9">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-ink-500">
                      Certificate of completion
                    </p>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <Icon name="award" className="h-5 w-5" />
                    </span>
                  </div>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-brand-700">
                    Awarded to
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
                    Learner name
                  </p>
                  <p className="mt-4 text-sm text-ink-500">For completing</p>
                  <p className="text-lg font-bold text-ink-900">
                    {featured[0]?.title ?? 'Workplace Communication'}
                  </p>
                  <div className="mt-7 grid grid-cols-2 gap-4 border-t border-ink-200 pt-5 text-xs">
                    <div>
                      <p className="text-ink-500">Final score</p>
                      <p className="mt-0.5 text-sm font-bold tabular-nums text-ink-900">100%</p>
                    </div>
                    <div>
                      <p className="text-ink-500">Verify code</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-ink-900">SAMPLE-CODE</p>
                    </div>
                  </div>
                  <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <Icon name="shield" className="h-4 w-4" />
                    Publicly verifiable · PDF download
                  </p>
                </div>
              </div>
              <span className="absolute -bottom-3 left-6 rounded border border-ink-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-500 shadow-card">
                Sample certificate
              </span>
            </div>
          </div>
        </section>

        <section id="certificates" className="scroll-mt-20 bg-ink-900 text-white">
          <div className="container-page grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:py-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-300">
                Proof you can share
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                A certificate that does not need a phone call
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                Pass all four core activities and SkillForge issues a certificate automatically. Each
                one has a unique public verification page and a PDF you can send to an employer.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/80">
                {[
                  'Only name, course, issue date and score are public',
                  'Verification works without a SkillForge account',
                  'Scores come from recorded activity attempts',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded border border-white/15 bg-white/5 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Icon name="shield" className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-bold">Valid certificate</p>
                  <p className="text-xs text-white/55">Public verification preview</p>
                </div>
              </div>
              <div className="mt-5 border border-white/10 bg-white p-5 text-ink-900">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-ink-500">
                  Certificate of completion
                </p>
                <p className="mt-3 text-xl font-extrabold">Learner name</p>
                <p className="text-sm text-ink-600">{featured[0]?.title ?? 'Workplace Communication'}</p>
                <div className="mt-4 flex items-center justify-between border-t border-ink-200 pt-3 text-xs">
                  <span className="text-ink-500">Final score</span>
                  <span className="font-bold tabular-nums">100%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-ink-200 bg-brand-50">
          <div className="container-page flex flex-col items-start justify-between gap-5 py-10 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900">
                Start with one glossary. Leave with proof.
              </h2>
              <p className="mt-1 text-sm text-ink-600">
                Create a free account and open your first course in under a minute.
              </p>
            </div>
            <Link
              href="/register"
              className="shrink-0 rounded bg-brand-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Get started
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
