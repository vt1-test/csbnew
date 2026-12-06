import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAdmin, requireApiStaff, writeAudit, zodError } from '@/lib/api';
import type { Course } from '@/lib/types';
import { slugify } from '@/lib/utils';
import { uuidSchema } from '@/lib/validation';

const status = z.enum(['draft', 'published', 'archived']);

const createSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(160).optional(),
  description: z.string().trim().max(4000).optional().nullable(),
  status: status.optional(),
  pass_mark: z.number().int().min(0).max(100).optional(),
  certificate_enabled: z.boolean().optional(),
});

const updateSchema = z.object({
  id: uuidSchema,
  title: z.string().trim().min(2).max(160).optional(),
  slug: z.string().trim().max(160).optional(),
  description: z.string().trim().max(4000).optional().nullable(),
  status: status.optional(),
  pass_mark: z.number().int().min(0).max(100).optional(),
  certificate_enabled: z.boolean().optional(),
});

const deleteSchema = z.object({ id: uuidSchema });

export async function GET() {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ courses: data });
}

export async function POST(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const body = parsed.data;

  const slug = slugify(body.slug || body.title);
  if (!slug) return NextResponse.json({ error: 'A valid slug is required' }, { status: 400 });

  const { data, error } = await auth.supabase
    .from('courses')
    .insert({
      slug,
      title: body.title,
      description: body.description ?? null,
      status: body.status ?? 'draft',
      pass_mark: body.pass_mark ?? 80,
      certificate_enabled: body.certificate_enabled ?? true,
      created_by: auth.user.id,
    })
    .select('*')
    .single();

  if (error) {
    const conflict = error.code === '23505';
    return NextResponse.json(
      { error: conflict ? 'That slug is already in use.' : error.message },
      { status: conflict ? 409 : 500 },
    );
  }

  await writeAudit(auth.user.id, 'course.create', 'course', data.id, {
    title: data.title,
    slug: data.slug,
  });

  return NextResponse.json({ course: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { id, slug: rawSlug, ...fields } = parsed.data;

  const patch: Partial<Omit<Course, 'id' | 'created_at'>> = { ...fields };
  if (rawSlug !== undefined) {
    const slug = slugify(rawSlug);
    if (!slug) return NextResponse.json({ error: 'A valid slug is required' }, { status: 400 });
    patch.slug = slug;
  }

  const { data, error } = await auth.supabase
    .from('courses')
    .update(patch)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    const conflict = error.code === '23505';
    return NextResponse.json(
      { error: conflict ? 'That slug is already in use.' : error.message },
      { status: conflict ? 409 : 500 },
    );
  }
  if (!data) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

  await writeAudit(auth.user.id, 'course.update', 'course', data.id, {
    fields: Object.keys(patch),
  });

  return NextResponse.json({ course: data });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase
    .from('courses')
    .delete()
    .eq('id', parsed.data.id)
    .select('id, title')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

  await writeAudit(auth.user.id, 'course.delete', 'course', data.id, { title: data.title });

  return NextResponse.json({ ok: true });
}
