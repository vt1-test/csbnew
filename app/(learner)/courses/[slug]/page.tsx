import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { REQUIRED_ACTIVITIES } from '@/lib/certificates';
import { ActivityCard } from '@/components/dashboard/activity-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ActivityType, Progress } from '@/lib/types';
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

  const rows = (progress ?? []) as Progress[];
  const isStaff = ['admin', 'instructor'].includes(profile.role);
  const completedRequired = REQUIRED_ACTIVITIES.filter((activity) =>
    rows.some((row) => row.activity === activity && row.completed),
  );

  const scoreFor = (activity: ActivityType) =>
    rows.find((row) => row.activity === activity)?.best_score ?? null;
  const completedFor = (activity: ActivityType) =>
    rows.some((row) => row.activity === activity && row.completed);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/courses" className="text-sm font-medium text-indigo-700 hover:underline">
        ← All courses
      </Link>

      {isStaff && course.status !== 'published' && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Staff preview.</strong> This course is {course.status} and is not visible to
          learners until it is published.
        </div>
      )}

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                  Course
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight">{course.title}</h1>
              </div>
              <Badge variant={course.status === 'published' ? 'success' : 'warning'}>
                {course.status}
              </Badge>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              {course.description ??
                'Work through the glossary, then practise with five interactive activities.'}
            </p>
            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div className="flex items-center gap-2">
                <dt className="text-slate-500">Terms</dt>
                <dd className="font-semibold text-slate-900">{(terms ?? []).length}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="text-slate-500">Pass mark</dt>
                <dd className="font-semibold text-slate-900">{course.pass_mark}%</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="text-slate-500">Core activities</dt>
                <dd className="font-semibold text-slate-900">
                  {completedRequired.length}/{REQUIRED_ACTIVITIES.length} passed
                </dd>
              </div>
            </dl>
          </div>

          <h2 className="mt-8 text-xl font-bold tracking-tight">Activities</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {ACTIVITIES.map((activity) => (
              <ActivityCard
                key={activity.key}
                href={`/courses/${course.slug}/${activity.href}`}
                title={activity.title}
                description={activity.description}
                score={scoreFor(activity.key)}
                completed={completedFor(activity.key)}
                optional={activity.optional}
              />
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Certificate progress</h2>
            <p className="mt-1 text-xs text-slate-500">
              Pass all four core activities to earn a certificate.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {REQUIRED_ACTIVITIES.map((activity) => {
                const done = completedRequired.includes(activity);
                return (
                  <li key={activity} className="flex items-center justify-between gap-2">
                    <span className={done ? 'text-slate-800' : 'text-slate-500'}>
                      {activity === 'flashcards'
                        ? 'Flash cards'
                        : activity.charAt(0).toUpperCase() + activity.slice(1)}
                    </span>
                    {done ? (
                      <Badge variant="success">Passed</Badge>
                    ) : (
                      <span className="text-xs text-slate-400">Pending</span>
                    )}
                  </li>
                );
              })}
            </ul>

            {certificate ? (
              <div className="mt-5 rounded-xl bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-900">Certificate issued</p>
                <p className="mt-1 text-xs text-emerald-800">
                  Final score {certificate.final_score}% · code {certificate.verify_code}
                </p>
                <Link href={`/certificates/${certificate.id}`} className="mt-3 inline-block">
                  <Button size="sm">View certificate</Button>
                </Link>
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                {completedRequired.length} of {REQUIRED_ACTIVITIES.length} core activities passed.
                {course.certificate_enabled
                  ? ' Keep going — the certificate is issued automatically.'
                  : ' Certificates are disabled for this course.'}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-sm text-indigo-900">
            <h2 className="font-semibold">How scoring works</h2>
            <p className="mt-2 text-xs leading-relaxed text-indigo-800">
              Each activity records your best score. You need {course.pass_mark}% or higher in flash
              cards, quiz, matching and crossword. Glossary and Adventure are bonus practice.
            </p>
            <p className="mt-2 text-xs font-medium text-indigo-700">
              {pluralize(rows.length, 'attempt')} recorded so far.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
