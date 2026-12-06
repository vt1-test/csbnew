import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import { GlossaryList } from '@/components/activities/glossary-list';
import type { Term } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function GlossaryPage({ params }: { params: Promise<{ slug: string }> }) {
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
      title="Glossary"
      description="Every term in this course, with a definition written for learners. Search or filter by first letter."
    >
      <GlossaryList terms={(terms ?? []) as Term[]} courseSlug={course.slug} />
    </ActivityShell>
  );
}
