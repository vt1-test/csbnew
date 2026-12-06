import { readFile } from 'node:fs/promises';
import { config as loadEnv } from 'dotenv';
import Papa from 'papaparse';
import { createClient } from '@supabase/supabase-js';

loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

type Row = {
  term?: string;
  definition?: string;
  crossword?: string;
};

/**
 * Imports a glossary CSV into a course.
 *
 * Usage:
 *   npm run seed:glossary -- path/to/terms.csv workplace-communication
 *
 * CSV headers: term, definition, crossword (optional 1/0).
 */
async function main() {
  const [csvPath, slug = 'workplace-communication'] = process.argv.slice(2);

  if (!csvPath) {
    console.error('Usage: npm run seed:glossary -- <file.csv> [course-slug]');
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    process.exit(1);
  }

  const text = await readFile(csvPath, 'utf8');
  const parsed = Papa.parse<Row>(text, { header: true, skipEmptyLines: true });

  if (parsed.errors.length > 0) {
    console.error(`CSV parse error: ${parsed.errors[0].message}`);
    process.exit(1);
  }

  const rows = parsed.data
    .filter((row) => row.term?.trim() && row.definition?.trim())
    .map((row, index) => ({
      term: row.term!.trim(),
      definition: row.definition!.trim(),
      sort_order: index + 1,
      crossword_eligible: row.crossword ? /^(1|true|yes)$/i.test(row.crossword.trim()) : true,
    }));

  if (rows.length === 0) {
    console.error('No valid rows found. Expected columns: term, definition, crossword.');
    process.exit(1);
  }

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: course, error: courseError } = await admin
    .from('courses')
    .select('id, title')
    .eq('slug', slug)
    .maybeSingle();

  if (courseError) throw courseError;
  if (!course) {
    console.error(`No course found with slug "${slug}".`);
    process.exit(1);
  }

  const { error, count } = await admin
    .from('terms')
    .upsert(
      rows.map((row) => ({ ...row, course_id: course.id })),
      { onConflict: 'course_id,term', count: 'exact' },
    );

  if (error) throw error;
  console.log(`Imported ${count ?? rows.length} terms into ${course.title}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
