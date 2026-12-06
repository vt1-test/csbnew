import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { CertificateActions } from '@/components/certificates/certificate-actions';
import {
  certificatePdfPath,
  certificateVerifyUrl,
} from '@/lib/certificates';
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
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/certificates" className="text-sm font-medium text-indigo-700 hover:underline">
            ← Back to certificates
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Your certificate</h1>
        </div>
        <CertificateActions verifyUrl={verifyUrl} />
      </div>

      <div className="mt-6 rounded-3xl border-[6px] border-indigo-700 bg-white p-2 shadow-xl print:border-4 print:shadow-none">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white via-indigo-50/30 to-white px-6 py-12 text-center sm:px-12">
          <p className="text-sm font-bold uppercase tracking-[0.35em] text-indigo-700">SkillForge</p>
          <p className="mt-6 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Certificate of Completion
          </p>
          <p className="mt-8 text-sm text-slate-500">This certifies that</p>
          <p className="mt-2 font-serif text-3xl font-bold text-indigo-800 sm:text-4xl">
            {profile.full_name ?? profile.email}
          </p>
          <p className="mt-6 text-base text-slate-700">has successfully completed</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {typedCourse?.title ?? 'the course'}
          </p>

          <div className="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-6 border-t border-slate-200 pt-6 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Final score</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{certificate.final_score}%</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Issued</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{formatDate(certificate.issued_at)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Verify code</p>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900">{certificate.verify_code}</p>
            </div>
          </div>

          <p className="mt-8 text-xs text-slate-500">
            Verify this certificate at{' '}
            <span className="font-medium text-slate-700">{verifyUrl}</span>
          </p>
        </div>
      </div>

      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
        <p className="text-slate-600">
          Share the public verification page so an employer can confirm this result.
        </p>
        <div className="flex gap-2">
          <Link
            href={certificateVerifyUrl(certificate.verify_code)}
            target="_blank"
            className="rounded-lg border border-indigo-200 px-4 py-2 font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Open verification page
          </Link>
          <a
            href={certificatePdfPath(certificate.id)}
            className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
          >
            Download PDF
          </a>
        </div>
      </div>
    </main>
  );
}
