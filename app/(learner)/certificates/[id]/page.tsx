import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { CertificateActions } from '@/components/certificates/certificate-actions';
import { certificatePdfPath, certificateVerifyUrl } from '@/lib/certificates';
import { Icon } from '@/components/ui/icons';
import type { Course } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Certificate' };
export const dynamic = 'force-dynamic';

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user, profile } = await requireUser();

  const { data: certificate } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!certificate) notFound();

  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('id', certificate.course_id)
    .maybeSingle();

  const typedCourse = course as Course | null;
  const verifyUrl = certificateVerifyUrl(certificate.verify_code);

  return (
    <main className="container-page py-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/certificates"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
          >
            <Icon name="chevron" className="h-3.5 w-3.5 rotate-180" />
            Back to certificates
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">Your certificate</h1>
        </div>
        <CertificateActions verifyUrl={verifyUrl} />
      </div>

      <div className="mx-auto mt-6 max-w-4xl border border-ink-200 bg-white p-2 shadow-soft print:border-0 print:p-0 print:shadow-none">
        <div className="border-[3px] border-brand-700 px-6 py-11 text-center sm:px-12 sm:py-14">
          <div className="flex items-center justify-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded bg-brand-600 text-white">
              <Icon name="award" className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-ink-900">SkillForge</span>
          </div>

          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.32em] text-brand-700">
            Certificate of completion
          </p>
          <p className="mt-5 text-sm text-ink-500">This certifies that</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {profile.full_name ?? profile.email}
          </p>
          <p className="mt-5 text-sm text-ink-500">has successfully completed</p>
          <p className="mt-1 text-xl font-bold text-brand-800 sm:text-2xl">
            {typedCourse?.title ?? 'the course'}
          </p>

          <div className="mx-auto mt-9 grid max-w-xl grid-cols-1 gap-5 border-t border-ink-200 pt-6 text-sm sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Final score</p>
              <p className="mt-1 text-lg font-extrabold tabular-nums text-ink-900">
                {certificate.final_score}%
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Issued</p>
              <p className="mt-1 text-lg font-bold text-ink-900">{formatDate(certificate.issued_at)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                Verify code
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-ink-900">{certificate.verify_code}</p>
            </div>
          </div>

          <p className="mt-8 text-xs text-ink-500">
            Verify this certificate at{' '}
            <span className="font-semibold text-ink-700">{verifyUrl}</span>
          </p>
        </div>
      </div>

      <div className="no-print mx-auto mt-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded border border-ink-200 bg-white p-5 text-sm">
        <p className="text-ink-600">
          Share the public verification page so an employer can confirm this result.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={certificateVerifyUrl(certificate.verify_code)}
            target="_blank"
            className="rounded border border-ink-900 px-4 py-2 font-bold text-ink-900 transition hover:bg-ink-50"
          >
            Open verification page
          </Link>
          <a
            href={certificatePdfPath(certificate.id)}
            className="rounded bg-ink-900 px-4 py-2 font-bold text-white transition hover:bg-ink-800"
          >
            Download PDF
          </a>
        </div>
      </div>
    </main>
  );
}
