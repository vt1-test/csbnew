import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAdmin, writeAudit, zodError } from '@/lib/api';
import { createAdminClient } from '@/lib/supabase/admin';
import type { UserRole } from '@/lib/types';
import { uuidSchema } from '@/lib/validation';

const schema = z.object({
  userId: uuidSchema,
  role: z.enum(['learner', 'instructor', 'admin']),
});

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ users: data });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { userId, role } = parsed.data;

  const admin = createAdminClient();
  const { data: target } = await admin
    .from('profiles')
    .select('id, role, email')
    .eq('id', userId)
    .maybeSingle();

  if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  if (target.role === 'admin' && role !== 'admin') {
    const { count } = await admin
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin');

    if ((count ?? 0) <= 1) {
      return NextResponse.json({ error: 'The last administrator cannot be demoted.' }, { status: 400 });
    }
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .update({ role: role as UserRole })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAudit(auth.user.id, 'user.role', 'profile', userId, {
    from: target.role,
    to: role,
    email: target.email,
  });

  return NextResponse.json({ profile: data });
}
