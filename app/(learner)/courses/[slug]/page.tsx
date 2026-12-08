import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { REQUIRED_ACTIVITIES } from '@/lib/certificates';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Icon } from '@/components/ui/icons';
import type { ActivityType, Progress as ProgressRow } from '@/lib/types';
import { pluralize } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { supabase } = await requireUser();
  const course = await getVisibleCourse(supabase, slug);
  return { title: course?.title ?? 'Course' };
}

const ACTIVITIES: {
  key: ActivityType;
  href: string;
  title: string;
  description: string;
  optional?: boolean;
}[] = [
  {
    key: 'glossary',
    href: 'glossary',
    title: 'Glossary',
    description: 'Review every term and definition before you start practising.',
    optional: true,
  },
  {
    key: 'flashcards',
    href: 'flashcards',
    title: 'Flash Cards',
    description: 'Flip each card, mark what you know and build recall one term at a time.',
  },
  {
    key: 'quiz',
    href: 'quiz',
    title: 'Quiz',
    description: 'Ten auto-generated multiple-choice questions drawn from the glossary.',
  },
  {
    key: 'matching',
    href: 'matching',
    title: 'Matching',
    description: 'Pair eight terms with their definitions. Every miss lowers your score.',
  },
  {
    key: 'crossword',
    href: 'crossword',
    title: 'Crossword',
    description: 'A real crossword built from the course vocabulary, with clues from the definitions.',
  },
  {
    key: 'adventure',
    href: 'adventure',
    title: 'Adventure',
    description: 'Answer correctly to damage enemies. Bonus activity — it does not block your certificate.',
    optional: true,
  },
];

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user, profile } = await requireUser();
  const course = await getVisibleCourse(supabase, slug);
  if (!course) notFound();

  const [{ data: terms }, { data: progress }, { data: certificate }] = await Promise.all([
    supabase.from('terms').select('id').eq('course_id', course.id),
    supabase.from('progress').select('*').eq('user_id', user.id).eq('course_id', course.id),
    supabase
      .from('certificates')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .maybeSingle(),
  ]);

  const rows = (progress ?? []) as ProgressRow[];
  const isStaff = ['admin', 'instructor'].includes(profile.role);
  const completedRequired = REQUIRED_ACTIVITIES.filter((activity) =>
    rows.some((row) => row.activity === activity && row.completed),
  );
  const percent = Math.round((completedRequired.length / REQUIRED_ACTIVITIES.length) * 100);

  const scoreFor = (activity: ActivityType) =>
    rows.find((row) => row.activity === activity)?.best_score ?? null;
  const completedFor = (activity: ActivityType) =>
    rows.some((row) => row.activity === activity && row.completed);

  return (
    <main>
      <section className="bg-ink-900 text-white">
        <div className="container-page pb-14 pt-6 lg:pb-28 lg:pt-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-white/55" aria-label="Breadcrumb">
            <Link href="/courses" className="font-semibold text-white/70 transition hover:text-white">
              Courses
            </Link>
            <Icon name="chevron" className="h-3 w-3" />
            <span className="truncate text-white/55">{course.title}</span>
          </nav>

          {isStaff && course.status !== 'published' && (
            <div className="mt-5 rounded border border-deal/40 bg-deal/10 px-4 py-3 text-sm text-deal">
              <strong>Staff preview.</strong> This course is {course.status} and is not visible to
              learners until it is published.
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-300">Course</p>
            <Badge variant={course.status === 'published' ? 'success' : 'warning'}>{course.status}</Badge>
          </div>

          <h1 className="mt-2 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            {course.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70">
            {course.description ??
              'Work through the glossary, then practise with five interactive activities.'}
          </p>

          <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-white/45">Terms</dt>
              <dd className="mt-0.5 font-bold">{(terms ?? []).length}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-white/45">Pass mark</dt>
              <dd className="mt-0.5 font-bold tabular-nums">{course.pass_mark}%</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-white/45">
                Core activities
              </dt>
              <dd className="mt-0.5 font-bold tabular-nums">
                {completedRequired.length}/{REQUIRED_ACTIVITIES.length} passed
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-white/45">Certificate</dt>
              <dd className="mt-0.5 font-bold">
                {course.certificate_enabled ? 'Enabled' : 'Not available'}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="container-page pb-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="lg:pt-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-body">Activities</h2>
                <p className="mt-1 text-sm text-muted">
                  Work through the four core activities to qualify for a certificate. Bonus practice
                  does not affect eligibility.
                </p>
              </div>
              <span className="text-xs font-semibold text-muted">
                {pluralize(rows.length, 'attempt')} recorded
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded border border-line bg-surface">
              {ACTIVITIES.map((activity, index) => {
                const score = scoreFor(activity.key);
                const completed = completedFor(activity.key);

                return (
                  <Link
                    key={activity.key}
                    href={`/courses/${course.slug}/${activity.href}`}
                    className="group flex items-start gap-3 border-b border-line p-4 transition last:border-0 hover:bg-accent-soft/50 sm:gap-4 sm:p-5"
                  >
                    <span className="mt-0.5 w-6 shrink-0 text-sm font-extrabold tabular-nums text-ink-300">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-body group-hover:text-accent">
                          {activity.title}
                        </h3>
                        {activity.optional && <Badge variant="outline">Bonus</Badge>}
                        {completed && <Badge variant="success">Passed</Badge>}
                        {!completed && score != null && <Badge variant="warning">In progress</Badge>}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{activity.description}</p>
                      {score != null && (
                        <p className="mt-1.5 text-xs font-semibold text-muted">
                          Best score <span className="tabular-nums text-body">{score}%</span>
                        </p>
                      )}
                    </div>
                    <Icon
                      name="chevron"
                      className="mt-1 h-4 w-4 shrink-0 text-faint transition group-hover:text-accent"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          <aside className="relative z-10 space-y-4 lg:-mt-28">
            <div className="rounded border border-line bg-surface p-5 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold text-body">Certificate progress</h2>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Icon name="award" className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-4xl font-extrabold tabular-nums tracking-tight text-body">
                {percent}%
              </p>
              <Progress value={percent} className="mt-2" label="Core activities passed" />
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Pass all four core activities to earn a certificate.
              </p>

              <ul className="mt-4 divide-y divide-line border-y border-line">
                {REQUIRED_ACTIVITIES.map((activity) => {
                  const done = completedRequired.includes(activity);
                  return (
                    <li key={activity} className="flex items-center justify-between gap-2 py-2.5">
                      <span className={done ? 'text-sm font-semibold text-body' : 'text-sm text-muted'}>
                        {activity === 'flashcards'
                          ? 'Flash cards'
                          : activity.charAt(0).toUpperCase() + activity.slice(1)}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                          <Icon name="check" className="h-3.5 w-3.5" />
                          Passed
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-faint">Pending</span>
                      )}
                    </li>
                  );
                })}
              </ul>

              {certificate ? (
                <div className="mt-4 rounded border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950 p-4">
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Certificate issued</p>
                  <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                    Final score {certificate.final_score}% · code {certificate.verify_code}
                  </p>
                  <Link href={`/certificates/${certificate.id}`} className="mt-3 inline-block">
                    <Button size="sm">View certificate</Button>
                  </Link>
                </div>
              ) : (
                <p className="mt-4 rounded bg-canvas p-4 text-xs leading-relaxed text-muted">
                  {completedRequired.length} of {REQUIRED_ACTIVITIES.length} core activities passed.
                  {course.certificate_enabled
                    ? ' Keep going — the certificate is issued automatically.'
                    : ' Certificates are disabled for this course.'}
                </p>
              )}
            </div>

            <div className="rounded border border-line bg-surface p-5">
              <h2 className="font-bold text-body">How scoring works</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Each activity records your best score. You need {course.pass_mark}% or higher in flash
                cards, quiz, matching and crossword. Glossary and Adventure are bonus practice.
              </p>
              <p className="mt-3 text-xs font-semibold text-accent">
                {pluralize(rows.length, 'attempt')} recorded so far.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
