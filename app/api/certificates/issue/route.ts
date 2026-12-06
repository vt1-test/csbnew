import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser, writeAudit, zodError } from '@/lib/api';
import { createAdminClient } from '@/lib/supabase/admin';
import { REQUIRED_ACTIVITIES, finalScore, isCourseComplete } from '@/lib/certificates';
import { uuidSchema } from '@/lib/validation';

const schema = z.object({
  courseId: uuidSchema,
  userId: uuidSchema.optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const targetUserId = parsed.data.userId ?? auth.user.id;
  const isStaff = ['admin', 'instructor'].includes(auth.profile.role);
  if (targetUserId !== auth.user.id && !isStaff) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: course } = await auth.supabase
    .from('courses')
    .select('id, title, status, certificate_enabled, pass_mark')
    .eq('id', parsed.data.courseId)
    .maybeSingle();

  if (!course || course.status !== 'published') {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  }
  if (!course.certificate_enabled) {
    return NextResponse.json({ error: 'Certificates are disabled for this course.' }, { status: 400 });
  }

  const { data: progress, error: progressError } = await auth.supabase
    .from('progress')
    .select('*')
    .eq('user_id', targetUserId)
    .eq('course_id', course.id);

  if (progressError) return NextResponse.json({ error: progressError.message }, { status: 500 });
  if (!isCourseComplete(progress ?? [])) {
    return NextResponse.json(
      { error: 'All four core activities must be passed first.' },
      { status: 400 },
    );
  }

  const score = finalScore(progress ?? []);
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from('certificates')
    .select('*')
    .eq('user_id', targetUserId)
    .eq('course_id', course.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ certificate: existing });
  }

  const { data, error } = await admin
    .from('certificates')
    .insert({
      user_id: targetUserId,
      course_id: course.id,
      final_score: score,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      const { data: raced } = await admin
        .from('certificates')
        .select('*')
        .eq('user_id', targetUserId)
        .eq('course_id', course.id)
        .maybeSingle();
      if (raced) return NextResponse.json({ certificate: raced });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await admin
    .from('enrollments')
    .update({ completed_at: new Date().toISOString() })
    .eq('user_id', targetUserId)
    .eq('course_id', course.id);

  await writeAudit(auth.user.id, 'certificate.issue', 'certificate', data.id, {
    courseId: course.id,
    userId: targetUserId,
    score,
    activities: REQUIRED_ACTIVITIES,
  });

  return NextResponse.json({ certificate: data }, { status: 201 });
}
