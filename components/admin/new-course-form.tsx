'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Course, CourseStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';

export function NewCourseForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    pass_mark: 80,
    certificate_enabled: true,
    status: 'draft' as CourseStatus,
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  const setTitle = (title: string) => {
    setForm((current) => ({
      ...current,
      title,
      slug: slugTouched ? current.slug : slugify(title),
    }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setToast(null);

    const response = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, slug: form.slug || slugify(form.title) }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; course?: Course } | null;
    setBusy(false);

    if (!response.ok || !body?.course) {
      setToast({ message: body?.error ?? 'Could not create the course.', variant: 'error' });
      return;
    }

    router.push(`/admin/courses/${body.course.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {toast && (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      )}

      <div className="mt-4 grid gap-4">
        <Field label="Title" htmlFor="title">
          <Input
            id="title"
            value={form.title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Customer Service Essentials"
            required
          />
        </Field>

        <Field label="Slug" htmlFor="slug" hint="Used in the public course URL. Lowercase letters, numbers and hyphens.">
          <Input
            id="slug"
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setForm({ ...form, slug: slugify(event.target.value) });
            }}
            placeholder="customer-service-essentials"
            required
          />
        </Field>

        <Field label="Description" htmlFor="description">
          <Textarea
            id="description"
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="What learners will practise in this course."
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pass mark (%)" htmlFor="pass_mark">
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

          <Field label="Status" htmlFor="status">
            <select
              id="status"
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value as CourseStatus })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.certificate_enabled}
            onChange={(event) => setForm({ ...form, certificate_enabled: event.target.checked })}
            className="h-4 w-4 rounded border-slate-300"
          />
          Issue certificates
        </label>

        <div>
          <Button type="submit" disabled={busy}>
            {busy ? 'Creating…' : 'Create course'}
          </Button>
        </div>
      </div>
    </form>
  );
}
