import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiStaff, writeAudit, zodError } from '@/lib/api';
import { generateCrossword } from '@/lib/crossword/generator';
import type { Json } from '@/lib/types';
import { uuidSchema } from '@/lib/validation';

const schema = z.object({
  courseId: uuidSchema,
  seed: z.number().int().min(0).max(1_000_000_000).optional(),
  size: z.number().int().min(11).max(31).optional(),
  save: z.boolean().optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const body = parsed.data;

  const { data: course } = await auth.supabase
    .from('courses')
    .select('id, title')
    .eq('id', body.courseId)
    .maybeSingle();
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

  const { data: terms, error } = await auth.supabase
    .from('terms')
    .select('id, answer_key, definition')
    .eq('course_id', body.courseId)
    .eq('crossword_eligible', true)
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!terms || terms.length === 0) {
    return NextResponse.json(
      { error: 'No crossword-eligible terms. Mark at least one term as eligible.' },
      { status: 400 },
    );
  }

  const seed = body.seed ?? 42;
  const size = body.size ?? 21;
  const layout = generateCrossword(
    terms.map((term) => ({
      termId: term.id,
      answer: term.answer_key,
      clue: term.definition,
    })),
    { seed, size },
  );

  if (body.save && layout.placements.length > 0) {
    await auth.supabase
      .from('crossword_puzzles')
      .update({ is_active: false })
      .eq('course_id', body.courseId)
      .eq('is_active', true);

    const { error: saveError } = await auth.supabase.from('crossword_puzzles').insert({
      course_id: body.courseId,
      title: `${course.title} crossword`,
      rows: layout.rows,
      cols: layout.cols,
      layout: layout as unknown as Json,
      seed,
      is_active: true,
    });

    if (saveError) {
      return NextResponse.json({ error: saveError.message }, { status: 500 });
    }

    await writeAudit(auth.user.id, 'crossword.save', 'course', body.courseId, {
      seed,
      size,
      placed: layout.placements.length,
      requested: terms.length,
    });
  }

  return NextResponse.json({
    layout,
    placed: layout.placements.length,
    requested: terms.length,
  });
}
