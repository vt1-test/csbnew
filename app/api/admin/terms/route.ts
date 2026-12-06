import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiStaff, writeAudit, zodError } from '@/lib/api';
import { uuidSchema } from '@/lib/validation';

const createSchema = z.object({
  courseId: uuidSchema,
  term: z.string().trim().min(1).max(200),
  definition: z.string().trim().min(1).max(4000),
  sort_order: z.number().int().min(0).optional(),
  crossword_eligible: z.boolean().optional(),
});

const updateSchema = z.object({
  id: uuidSchema,
  term: z.string().trim().min(1).max(200).optional(),
  definition: z.string().trim().min(1).max(4000).optional(),
  sort_order: z.number().int().min(0).optional(),
  crossword_eligible: z.boolean().optional(),
});

const deleteSchema = z.object({ id: uuidSchema });

export async function GET(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const courseId = new URL(request.url).searchParams.get('courseId');
  const parsed = uuidSchema.safeParse(courseId);
  if (!parsed.success) return NextResponse.json({ error: 'courseId is required' }, { status: 400 });

  const { data, error } = await auth.supabase
    .from('terms')
    .select('*')
    .eq('course_id', parsed.data)
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ terms: data });
}

export async function POST(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const body = parsed.data;

  const { data: course } = await auth.supabase
    .from('courses')
    .select('id')
    .eq('id', body.courseId)
    .maybeSingle();

  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

  let sortOrder = body.sort_order;
  if (sortOrder === undefined) {
    const { data: last } = await auth.supabase
      .from('terms')
      .select('sort_order')
      .eq('course_id', body.courseId)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();
    sortOrder = (last?.sort_order ?? 0) + 1;
  }

  const { data, error } = await auth.supabase
    .from('terms')
    .insert({
      course_id: body.courseId,
      term: body.term,
      definition: body.definition,
      sort_order: sortOrder,
      crossword_eligible: body.crossword_eligible ?? true,
    })
    .select('*')
    .single();

  if (error) {
    const conflict = error.code === '23505';
    return NextResponse.json(
      { error: conflict ? 'That term already exists in this course.' : error.message },
      { status: conflict ? 409 : 500 },
    );
  }

  await writeAudit(auth.user.id, 'term.create', 'term', data.id, {
    courseId: body.courseId,
    term: data.term,
  });

  return NextResponse.json({ term: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { id, ...fields } = parsed.data;

  const { data, error } = await auth.supabase
    .from('terms')
    .update(fields)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    const conflict = error.code === '23505';
    return NextResponse.json(
      { error: conflict ? 'That term already exists in this course.' : error.message },
      { status: conflict ? 409 : 500 },
    );
  }
  if (!data) return NextResponse.json({ error: 'Term not found' }, { status: 404 });

  await writeAudit(auth.user.id, 'term.update', 'term', data.id, {
    fields: Object.keys(fields),
  });

  return NextResponse.json({ term: data });
}

export async function DELETE(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase
    .from('terms')
    .delete()
    .eq('id', parsed.data.id)
    .select('id, term')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Term not found' }, { status: 404 });

  await writeAudit(auth.user.id, 'term.delete', 'term', data.id, { term: data.term });

  return NextResponse.json({ ok: true });
}
