'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Course } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

export function CourseForm({ course }: { course: Course }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: course.title,
    description: course.description ?? '',
    status: course.status,
    pass_mark: course.pass_mark,
    certificate_enabled: course.certificate_enabled,
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setToast(null);

    const response = await fetch('/api/admin/courses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: course.id, ...form }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);

    if (!response.ok) {
      setToast({ message: body?.error ?? 'Could not save the course.', variant: 'error' });
      return;
    }

    setToast({ message: 'Course saved.', variant: 'success' });
    router.refresh();
  };

  return (
    <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Course settings</h2>
          <p className="mt-1 text-sm text-slate-600">
            Public URL: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/courses/{course.slug}</code>
          </p>
        </div>
        {course.status === 'published' && (
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-lg border border-indigo-200 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            View course
          </Link>
        )}
      </div>

      {toast && (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field label="Title" htmlFor="course_title" className="md:col-span-2">
          <Input
            id="course_title"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
          />
        </Field>

        <Field label="Description" htmlFor="course_description" className="md:col-span-2">
          <Textarea
            id="course_description"
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </Field>

        <Field label="Status" htmlFor="course_status">
          <select
            id="course_status"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value as Course['status'] })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </Field>

        <Field label="Pass mark (%)" htmlFor="pass_mark" hint="Learners must reach this score on each core activity.">
          <Input
            id="pass_mark"
            type="number"
            min={0}
            max={100}
            value={form.pass_mark}
            onChange={(event) => setForm({ ...form, pass_mark: Number(event.target.value) })}
            required
          />
        </Field>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
          <input
            type="checkbox"
            checked={form.certificate_enabled}
            onChange={(event) => setForm({ ...form, certificate_enabled: event.target.checked })}
            className="h-4 w-4 rounded border-slate-300"
          />
          Issue certificates when all four core activities are passed
        </label>

        <div className="md:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save course'}
          </Button>
        </div>
      </div>
    </form>
  );
}
