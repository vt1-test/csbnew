import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { certificateVerifyPath } from '@/lib/certificates';
import type { Certificate, Course } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Certificates' };
export const dynamic = 'force-dynamic';

export default async function CertificatesPage() {
  const { supabase, user } = await requireUser();

  const { data: certificates } = await supabase
    .from('certificates')
    .select('*')
    .eq('user_id', user.id)
    .order('issued_at', { ascending: false });

  const courseIds = [...new Set((certificates ?? []).map((certificate) => certificate.course_id))];
  const { data: courses } =
    courseIds.length > 0
      ? await supabase.from('courses').select('*').in('id', courseIds)
      : { data: [] as Course[] };

  const courseById = new Map(((courses ?? []) as Course[]).map((course) => [course.id, course]));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Achievements</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Certificates are issued automatically when all four core activities are passed. Each one
          has a public verification code.
        </p>
      </div>

      {(certificates ?? []).length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">No certificates yet</p>
          <p className="mt-1 text-sm text-slate-600">
            Pass flash cards, quiz, matching and crossword in a course to earn one.
          </p>
          <Link href="/courses" className="mt-4 inline-block">
            <Button>Browse courses</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {(certificates as Certificate[]).map((certificate) => {
            const course = courseById.get(certificate.course_id);
            return (
              <article
                key={certificate.id}
                className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm"
              >
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-400" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                      Certificate of completion
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      {course?.title ?? 'Course'}
                    </h2>
                  </div>
                  <Badge variant="success">{certificate.final_score}%</Badge>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Issued</dt>
                    <dd className="font-medium text-slate-800">{formatDate(certificate.issued_at)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Verify code</dt>
                    <dd className="font-mono text-xs font-semibold text-slate-800">
                      {certificate.verify_code}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/certificates/${certificate.id}`}>
                    <Button size="sm">View certificate</Button>
                  </Link>
                  <Link href={certificateVerifyPath(certificate.verify_code)} target="_blank">
                    <Button size="sm" variant="secondary">
                      Public page
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
