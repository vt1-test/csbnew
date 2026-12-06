import { NextResponse } from 'next/server';
import Papa from 'papaparse';
import { requireApiStaff, writeAudit } from '@/lib/api';
import { uuidSchema } from '@/lib/validation';

type CsvRow = {
  term?: string;
  definition?: string;
  crossword?: string;
};

export async function POST(request: Request) {
  const auth = await requireApiStaff();
  if (!auth.ok) return auth.response;

  const form = await request.formData();
  const courseId = uuidSchema.safeParse(String(form.get('courseId') ?? ''));
  if (!courseId.success) {
    return NextResponse.json({ error: 'A valid courseId is required.' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No CSV file was uploaded.' }, { status: 400 });
  }
  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: 'CSV must be smaller than 2 MB.' }, { status: 400 });
  }

  const { data: course } = await auth.supabase
    .from('courses')
    .select('id')
    .eq('id', courseId.data)
    .maybeSingle();
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

  const text = await file.text();
  const parsed = Papa.parse<CsvRow>(text, { header: true, skipEmptyLines: true });

  if (parsed.errors.length > 0) {
    return NextResponse.json(
      { error: `CSV parse error: ${parsed.errors[0].message}` },
      { status: 400 },
    );
  }

  const rows = parsed.data
    .filter((row) => row.term?.trim() && row.definition?.trim())
    .map((row, index) => ({
      course_id: courseId.data,
      term: row.term!.trim(),
      definition: row.definition!.trim(),
      sort_order: index + 1,
      crossword_eligible: row.crossword
        ? /^(1|true|yes)$/i.test(row.crossword.trim())
        : true,
    }));

  if (rows.length === 0) {
    return NextResponse.json({ error: 'No valid term/definition rows found.' }, { status: 400 });
  }
  if (rows.length > 5000) {
    return NextResponse.json({ error: 'Import is limited to 5,000 terms.' }, { status: 400 });
  }

  const { error, count } = await auth.supabase
    .from('terms')
    .upsert(rows, { onConflict: 'course_id,term', count: 'exact' });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAudit(auth.user.id, 'terms.import', 'course', courseId.data, {
    count: count ?? rows.length,
  });

  return NextResponse.json({ imported: count ?? rows.length });
}
