import type { ActivityType } from '@/lib/types';

export interface AttemptPayload {
  courseId: string;
  activity: ActivityType;
  score: number;
  correct: number;
  total: number;
  durationSeconds: number;
  detail?: unknown;
}

export interface AttemptResponse {
  passed: boolean;
  certificateIssued: boolean;
}

export async function submitAttempt(payload: AttemptPayload): Promise<AttemptResponse> {
  const response = await fetch('/api/attempts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const body = (await response.json().catch(() => null)) as
    | (Partial<AttemptResponse> & { error?: string })
    | null;

  if (!response.ok) {
    throw new Error(body?.error ?? 'Could not save attempt. Please try again.');
  }

  return {
    passed: Boolean(body?.passed),
    certificateIssued: Boolean(body?.certificateIssued),
  };
}
