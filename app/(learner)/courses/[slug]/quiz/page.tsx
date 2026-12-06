import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import Quiz from '@/components/activities/quiz';
import type { Term } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function QuizPage({ params }: { params: Promise<{ slug: string }> }) {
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
      title="Quiz"
      description="Ten multiple-choice questions, mixing term-to-definition and definition-to-term prompts. You can retake it for a better score."
    >
      <Quiz terms={(terms ?? []) as Term[]} courseId={course.id} />
    </ActivityShell>
  );
}
