import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser, zodError } from '@/lib/api';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Json } from '@/lib/types';
import { uuidSchema } from '@/lib/validation';

const schema = z.object({
  courseId: uuidSchema,
  activity: z.enum(['glossary', 'flashcards', 'quiz', 'matching', 'crossword', 'adventure']),
  score: z.number().int().min(0).max(100),
  correct: z.number().int().min(0),
  total: z.number().int().min(0),
  durationSeconds: z.number().int().min(0).max(86400),
  detail: z.unknown().optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const body = parsed.data;

  if (body.total <= 0 || body.correct > body.total) {
    return NextResponse.json({ error: 'correct cannot exceed total' }, { status: 400 });
  }

  const expected = Math.round((body.correct / body.total) * 100);
  if (body.activity !== 'matching' && body.score !== expected) {
    return NextResponse.json({ error: 'score does not match correct/total' }, { status: 400 });
  }
  if (body.activity === 'matching' && body.score > expected) {
    return NextResponse.json({ error: 'score cannot exceed correct/total' }, { status: 400 });
  }

  const { data: course } = await auth.supabase
    .from('courses')
    .select('id, pass_mark, certificate_enabled, status')
    .eq('id', body.courseId)
    .maybeSingle();

  if (!course || course.status !== 'published') {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  }

  const passed = body.score >= course.pass_mark;
  const admin = createAdminClient();

  const { error } = await admin.from('attempts').insert({
    user_id: auth.user.id,
    course_id: body.courseId,
    activity: body.activity,
    score: body.score,
    correct: body.correct,
    total: body.total,
    duration_seconds: body.durationSeconds,
    passed,
    detail: (body.detail ?? null) as Json | null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: certificate } = await admin
    .from('certificates')
    .select('id')
    .eq('user_id', auth.user.id)
    .eq('course_id', body.courseId)
    .maybeSingle();

  return NextResponse.json({ passed, certificateIssued: Boolean(certificate) });
}
