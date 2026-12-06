import type { ActivityType, Progress } from '@/lib/types';
import { absoluteUrl } from '@/lib/utils';

export const REQUIRED_ACTIVITIES: ActivityType[] = ['flashcards', 'quiz', 'matching', 'crossword'];
export const ALL_ACTIVITIES: ActivityType[] = [...REQUIRED_ACTIVITIES, 'glossary', 'adventure'];

type ProgressLike = Pick<Progress, 'activity' | 'completed' | 'best_score'>;

export function completedRequiredActivities(progress: ProgressLike[]): ActivityType[] {
  return REQUIRED_ACTIVITIES.filter((activity) =>
    progress.some((row) => row.activity === activity && row.completed),
  );
}

export function isCourseComplete(progress: ProgressLike[]): boolean {
  return completedRequiredActivities(progress).length === REQUIRED_ACTIVITIES.length;
}

export function finalScore(progress: ProgressLike[]): number {
  const required = progress.filter((row) => REQUIRED_ACTIVITIES.includes(row.activity));
  if (required.length === 0) return 0;
  return Math.round(required.reduce((sum, row) => sum + row.best_score, 0) / required.length);
}

export function certificateVerifyPath(code: string): string {
  return `/verify/${encodeURIComponent(code)}`;
}

export function certificateVerifyUrl(code: string): string {
  return absoluteUrl(certificateVerifyPath(code));
}

export function certificatePdfPath(id: string): string {
  return `/api/certificates/${encodeURIComponent(id)}/pdf`;
}

export function isValidVerifyCode(code: string): boolean {
  return /^[a-f0-9]{12}$/i.test(code);
}
