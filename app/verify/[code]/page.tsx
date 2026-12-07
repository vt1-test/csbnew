import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';
import { isValidVerifyCode } from '@/lib/certificates';
import { Logo } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icons';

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
    <main className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-200 bg-white">
        <div className="container-page flex h-16 items-center justify-center">
          <Link href="/" aria-label="SkillForge home">
            <Logo />
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <div className="overflow-hidden rounded border border-ink-200 bg-white shadow-soft">
          <div className="h-1.5 bg-brand-600" />
          <div className="p-6 sm:p-8">
            {certificate ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <Icon name="shield" className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-emerald-800">
                      Valid certificate
                    </h1>
                    <p className="text-sm text-ink-500">Verification code {code}</p>
                  </div>
                </div>

                <div className="mt-7 border border-brand-200 bg-brand-50/60 p-6 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-700">
                    Certificate of completion
                  </p>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">
                    {certificate.full_name ?? 'SkillForge learner'}
                  </p>
                  <p className="mt-1 text-base font-semibold text-ink-700">
                    {certificate.course_title}
                  </p>
                  <p className="mt-4 text-sm text-ink-600">
                    Final score <strong className="tabular-nums text-ink-900">{certificate.final_score}%</strong>{' '}
                    · Issued {formatDate(certificate.issued_at)}
                  </p>
                </div>

                <p className="mt-5 text-center text-xs leading-relaxed text-ink-500">
                  This result was recorded by SkillForge. Only the learner name, course, issue date and
                  score are shown publicly.
                </p>
              </>
            ) : (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
                  <Icon name="shield" className="h-6 w-6" />
                </span>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-red-700">
                  Certificate not found
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">
                  No certificate matches the code{' '}
                  <code className="rounded bg-ink-100 px-1.5 py-0.5">{code}</code>. Check the code and
                  try again.
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-ink-500">
          <Link href="/login" className="font-bold text-brand-700 hover:underline">
            Sign in to SkillForge
          </Link>
        </p>
      </div>
    </main>
  );
}
