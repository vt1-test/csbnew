import { config as loadEnv } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

/**
 * Promotes an existing account to administrator.
 *
 * Usage:
 *   npm run seed:admin -- you@example.com "Your Name"
 *
 * The account must exist first (register in the app). The service-role key is
 * required because role changes are blocked for ordinary sessions by a trigger.
 */
async function main() {
  const [emailArg, nameArg] = process.argv.slice(2);
  const email = emailArg?.trim().toLowerCase();

  if (!email) {
    console.error('Usage: npm run seed:admin -- <email> ["Full Name"]');
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    process.exit(1);
  }

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('email', email)
    .maybeSingle();

  if (profileError) throw profileError;

  if (!profile) {
    // The account may exist in auth.users but have no profile row yet.
    let page = 1;
    let authUser: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null =
      null;

    while (!authUser && page <= 20) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw error;
      authUser = data.users.find((user) => user.email?.toLowerCase() === email) ?? null;
      if (data.users.length < 100) break;
      page += 1;
    }

    if (!authUser) {
      console.error(`No account exists for ${email}. Register it in the app first.`);
      process.exit(1);
    }

    const fullName =
      nameArg?.trim() ||
      (typeof authUser.user_metadata?.full_name === 'string'
        ? authUser.user_metadata.full_name
        : null);

    const { data: inserted, error: insertError } = await admin
      .from('profiles')
      .upsert(
        {
          id: authUser.id,
          email,
          full_name: fullName,
          role: 'admin',
        },
        { onConflict: 'id' },
      )
      .select('id, email, full_name, role')
      .single();

    if (insertError) throw insertError;
    console.log(`Created profile and promoted ${inserted.email} to admin.`);
    return;
  }

  const { data: updated, error: updateError } = await admin
    .from('profiles')
    .update({ role: 'admin', full_name: nameArg?.trim() || profile.full_name })
    .eq('id', profile.id)
    .select('id, email, full_name, role')
    .single();

  if (updateError) throw updateError;
  console.log(`Promoted ${updated.email} to ${updated.role}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
