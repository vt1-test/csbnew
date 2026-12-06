import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';
import { isValidVerifyCode } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = await createClient();
  const { data } = isValidVerifyCode(code)
    ? await supabase.rpc('verify_certificate', { p_code: code })
    : { data: null };
  const certificate = data?.[0];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-black text-white">
            SF
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">SkillForge</span>
        </Link>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
          {certificate ? (
            <>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  ✓
                </span>
                <div>
                  <h1 className="text-2xl font-bold text-emerald-800">Valid certificate</h1>
                  <p className="text-sm text-slate-500">Verification code {code}</p>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50/60 p-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">
                  Certificate of completion
                </p>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {certificate.full_name ?? 'SkillForge learner'}
                </p>
                <p className="mt-1 text-slate-700">{certificate.course_title}</p>
                <p className="mt-4 text-sm text-slate-600">
                  Final score <strong>{certificate.final_score}%</strong> · Issued{' '}
                  {formatDate(certificate.issued_at)}
                </p>
              </div>

              <p className="mt-6 text-center text-xs text-slate-500">
                This result was recorded by SkillForge. Only the learner name, course, issue date and
                score are shown publicly.
              </p>
            </>
          ) : (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-rose-700">Certificate not found</h1>
              <p className="mt-3 text-slate-600">
                No certificate matches the code <code className="rounded bg-slate-100 px-1.5 py-0.5">{code}</code>.
                Check the code and try again.
              </p>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/login" className="font-medium text-indigo-700 underline underline-offset-2">
            Sign in to SkillForge
          </Link>
        </p>
      </div>
    </main>
  );
}
