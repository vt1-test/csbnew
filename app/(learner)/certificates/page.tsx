import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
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
    <main>
      <div className="border-b border-line bg-surface">
        <div className="container-page py-8">
          <p className="eyebrow">Achievements</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body sm:text-[34px]">
            Certificates
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Certificates are issued automatically when all four core activities are passed. Each one
            has a public verification code.
          </p>
        </div>
      </div>

      <div className="container-page py-8">
        {(certificates ?? []).length === 0 ? (
          <div className="flex flex-col items-center rounded border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon name="award" className="h-6 w-6" />
            </span>
            <p className="mt-3 font-bold text-body">No certificates yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Pass flash cards, quiz, matching and crossword in a course to earn one.
            </p>
            <Link
              href="/courses"
              className="mt-5 rounded bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {(certificates as Certificate[]).map((certificate) => {
              const course = courseById.get(certificate.course_id);
              return (
                <article
                  key={certificate.id}
                  className="overflow-hidden rounded border border-line bg-surface"
                >
                  <div className="flex items-center gap-3 border-b border-line bg-accent-soft/60 px-5 py-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-accent-line">
                      <Icon name="award" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                        Certificate of completion
                      </p>
                      <h2 className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-body">
                        {course?.title ?? 'Course'}
                      </h2>
                    </div>
                    <Badge variant="success">{certificate.final_score}%</Badge>
                  </div>

                  <div className="p-5">
                    <dl className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                          Issued
                        </dt>
                        <dd className="mt-0.5 font-semibold text-body">
                          {formatDate(certificate.issued_at)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                          Verify code
                        </dt>
                        <dd className="mt-0.5 font-mono text-xs font-bold text-body">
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
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
