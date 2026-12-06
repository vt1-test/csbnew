import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import Matching from '@/components/activities/matching';
import type { Term } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function MatchingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await requireUser();
  const course = await getVisibleCourse(supabase, slug);
  if (!course) notFound();

  const { data: terms } = await supabase
    .from('terms')
    .select('*')
    .eq('course_id', course.id)
    .order('sort_order', { ascending: true });

  return (
    <ActivityShell
      course={course}
      title="Matching"
      description="Pick a term, then choose its definition. A miss costs points, so read carefully before you click."
    >
      <Matching terms={(terms ?? []) as Term[]} courseId={course.id} />
    </ActivityShell>
  );
}
