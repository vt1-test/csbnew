import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Json, Profile } from '@/lib/types';

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type ApiAuthSuccess = {
  ok: true;
  supabase: SupabaseServerClient;
  user: User;
  profile: Profile;
};

export type ApiAuthFailure = {
  ok: false;
  response: NextResponse;
};

export type ApiAuth = ApiAuthSuccess | ApiAuthFailure;

export async function requireApiUser(): Promise<ApiAuth> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, response: NextResponse.json({ error: 'Unauthorised' }, { status: 401 }) };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    return { ok: false, response: NextResponse.json({ error: 'Profile not found' }, { status: 403 }) };
  }

  return { ok: true, supabase, user, profile };
}

export async function requireApiStaff(): Promise<ApiAuth> {
  const auth = await requireApiUser();
  if (!auth.ok) return auth;
  if (!['admin', 'instructor'].includes(auth.profile.role)) {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  return auth;
}

export async function requireApiAdmin(): Promise<ApiAuth> {
  const auth = await requireApiUser();
  if (!auth.ok) return auth;
  if (auth.profile.role !== 'admin') {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  return auth;
}

export async function writeAudit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId: string | null,
  payload?: Json,
) {
  try {
    const admin = createAdminClient();
    await admin.from('audit_log').insert({
      actor_id: actorId,
      action,
      entity,
      entity_id: entityId,
      payload: payload ?? null,
    });
  } catch (error) {
    // Audit failures should be visible in logs but must not roll back the action.
    console.error('Audit log write failed', error);
  }
}

export function zodError(error: { flatten: () => unknown }) {
  return NextResponse.json({ error: error.flatten() }, { status: 400 });
}
