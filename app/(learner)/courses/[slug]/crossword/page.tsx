import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getVisibleCourse } from '@/lib/courses';
import { ActivityShell } from '@/components/courses/activity-shell';
import Crossword from '@/components/activities/crossword';
import { generateCrossword } from '@/lib/crossword/generator';
import { isCrosswordLayout } from '@/lib/crossword/validate';
import type { CrosswordLayout } from '@/lib/crossword/types';

export const dynamic = 'force-dynamic';

export default async function CrosswordPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await requireUser();
  const course = await getVisibleCourse(supabase, slug);
  if (!course) notFound();

  const [{ data: puzzle }, { data: terms }] = await Promise.all([
    supabase
      .from('crossword_puzzles')
      .select('*')
      .eq('course_id', course.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('terms')
      .select('*')
      .eq('course_id', course.id)
      .eq('crossword_eligible', true)
      .order('sort_order', { ascending: true }),
  ]);

  let layout: CrosswordLayout;
  if (puzzle && isCrosswordLayout(puzzle.layout)) {
    layout = puzzle.layout;
  } else {
    layout = generateCrossword(
      (terms ?? []).map((term) => ({
        termId: term.id,
        answer: term.answer_key,
        clue: term.definition,
      })),
      { seed: 42, size: 21 },
    );
  }

  return (
    <ActivityShell
      course={course}
      title="Crossword"
      description="Use the definitions as clues. Click a cell to switch direction, or pick a clue to jump to its word."
    >
      <Crossword layout={layout} courseId={course.id} />
    </ActivityShell>
  );
}
