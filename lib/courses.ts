import type { SupabaseClient } from '@supabase/supabase-js';
import type { Course, Database } from '@/lib/types';

/**
 * Fetches a course by slug using the caller's session. RLS decides whether a
 * draft course is visible (staff only), so an invisible course is a 404.
 */
export async function getVisibleCourse(
  supabase: SupabaseClient<Database>,
  slug: string,
): Promise<Course | null> {
  const { data } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle();
  return data;
}
