import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import type { AuditLogEntry, Json, Profile } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export const metadata: Metadata = { title: 'Admin settings' };
export const dynamic = 'force-dynamic';

function configured(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

function summarise(payload: Json | null) {
  if (!payload) return '—';
  const text = JSON.stringify(payload);
  return text.length > 90 ? `${text.slice(0, 87)}…` : text;
}

export default async function AdminSettingsPage() {
  const { supabase, profile } = await requireStaff();

  const isAdmin = profile.role === 'admin';
  const [{ data: auditData }, { data: actors }] = isAdmin
    ? await Promise.all([
        supabase.from('audit_log').select('*').order('created_at', { ascending: false }).limit(25),
        supabase.from('profiles').select('id, full_name, email'),
      ])
    : [{ data: [] as AuditLogEntry[] }, { data: [] as Pick<Profile, 'id' | 'full_name' | 'email'>[] }];

  const actorById = new Map(
    ((actors ?? []) as Pick<Profile, 'id' | 'full_name' | 'email'>[]).map((actor) => [
      actor.id,
      actor.full_name ?? actor.email,
    ]),
  );

  const checks = [
    {
      label: 'Supabase URL',
      ok: configured(process.env.NEXT_PUBLIC_SUPABASE_URL),
      hint: 'NEXT_PUBLIC_SUPABASE_URL',
    },
    {
      label: 'Supabase anon key',
      ok: configured(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      hint: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    },
    {
      label: 'Service role key (server only)',
      ok: configured(process.env.SUPABASE_SERVICE_ROLE_KEY),
      hint: 'SUPABASE_SERVICE_ROLE_KEY',
    },
    {
      label: 'Public site URL',
      ok: configured(process.env.NEXT_PUBLIC_SITE_URL),
      hint: 'NEXT_PUBLIC_SITE_URL',
    },
  ];

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="eyebrow">System</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">Settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-600">
          Environment health, administrator setup and the audit trail. Secrets are never rendered —
          only whether each variable is present.
        </p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded border border-ink-200 bg-white p-5">
            <h2 className="text-lg font-bold text-ink-900">Environment</h2>
            <ul className="mt-4 divide-y divide-ink-100">
              {checks.map((check) => (
                <li key={check.label} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink-800">{check.label}</p>
                    <p className="font-mono text-[10px] text-ink-500">{check.hint}</p>
                  </div>
                  <Badge variant={check.ok ? 'success' : 'danger'}>
                    {check.ok ? 'Configured' : 'Missing'}
                  </Badge>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-500">
              Runtime: {process.env.NODE_ENV ?? 'unknown'}
              {process.env.VERCEL_ENV ? ` · Vercel ${process.env.VERCEL_ENV}` : ''}. If a key is
              missing, add it to <code className="rounded bg-ink-100 px-1">.env.local</code> or your
              hosting provider and redeploy.
            </p>
          </section>

          {isAdmin && (
            <section>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink-900">Audit log</h2>
                  <p className="text-sm text-ink-600">The 25 most recent staff actions.</p>
                </div>
              </div>
              <div className="mt-3 overflow-x-auto rounded border border-ink-200 bg-white">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                    <tr>
                      <th className="p-3 font-semibold">When</th>
                      <th className="p-3 font-semibold">Actor</th>
                      <th className="p-3 font-semibold">Action</th>
                      <th className="p-3 font-semibold">Entity</th>
                      <th className="p-3 font-semibold">Payload</th>
                    </tr>
                  </thead>
                  <tbody>
                    {((auditData ?? []) as AuditLogEntry[]).map((entry) => (
                      <tr key={entry.id} className="border-t border-ink-100 align-top">
                        <td className="whitespace-nowrap p-3 text-ink-500">
                          {formatDateTime(entry.created_at)}
                        </td>
                        <td className="p-3 text-ink-700">
                          {entry.actor_id ? actorById.get(entry.actor_id) ?? 'Unknown' : 'System'}
                        </td>
                        <td className="p-3 font-medium text-ink-800">{entry.action}</td>
                        <td className="p-3 text-ink-600">
                          {entry.entity}
                          {entry.entity_id ? (
                            <span className="block font-mono text-[10px] text-ink-400">
                              {entry.entity_id}
                            </span>
                          ) : null}
                        </td>
                        <td className="max-w-xs p-3 font-mono text-[10px] leading-relaxed text-ink-500">
                          {summarise(entry.payload)}
                        </td>
                      </tr>
                    ))}
                    {(auditData ?? []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-ink-500">
                          No audit entries yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {!isAdmin && (
            <p className="rounded border border-ink-200 bg-white p-5 text-sm text-ink-600">
              The audit log is visible to administrators only. Ask an administrator if you need an
              export.
            </p>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded border border-ink-200 bg-white p-5 text-sm">
            <h2 className="font-semibold text-ink-900">Create the first administrator</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">
              Register the account in the app, then promote it from a trusted machine with the
              service-role key configured.
            </p>
            <pre className="mt-3 overflow-x-auto rounded bg-ink-950 p-3 text-[11px] leading-relaxed text-ink-100">
              <code>npm run seed:admin -- you@example.com &quot;Your Name&quot;</code>
            </pre>
            <p className="mt-2 text-xs text-ink-500">
              The script refuses to run without <code>SUPABASE_SERVICE_ROLE_KEY</code>.
            </p>
          </div>

          <div className="rounded border border-ink-200 bg-white p-5 text-sm">
            <h2 className="font-semibold text-ink-900">Deployment checklist</h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink-600">
              <li>Run the SQL migrations in order.</li>
              <li>Apply the seed file or import a CSV glossary.</li>
              <li>Set all four environment variables.</li>
              <li>Enable email confirmation and OAuth in Supabase if required.</li>
              <li>Verify a test certificate end to end.</li>
            </ul>
          </div>

          <div className="rounded border border-brand-100 bg-brand-50 p-5 text-xs leading-relaxed text-brand-900">
            <h2 className="text-sm font-semibold">Signed in as</h2>
            <p className="mt-1">{profile.email}</p>
            <p className="mt-1 capitalize">Role: {profile.role}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
