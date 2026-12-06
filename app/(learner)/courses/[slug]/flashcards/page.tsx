import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import FlashCards from '@/components/activities/flashcards';
import type { Term } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function FlashcardsPage({ params }: { params: Promise<{ slug: string }> }) {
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
      title="Flash Cards"
      description="Flip each card to reveal the definition, then be honest about whether you knew it. Your best score counts toward the certificate."
    >
      <FlashCards terms={(terms ?? []) as Term[]} courseId={course.id} />
    </ActivityShell>
  );
}
