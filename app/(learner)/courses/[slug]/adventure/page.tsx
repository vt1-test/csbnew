import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import Adventure from '@/components/activities/adventure';
import type { Term } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdventurePage({ params }: { params: Promise<{ slug: string }> }) {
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
      title="Adventure"
      description="Defeat five vocabulary enemies by answering correctly. A bonus activity for extra practice."
    >
      <Adventure terms={(terms ?? []) as Term[]} courseId={course.id} />
    </ActivityShell>
  );
}
