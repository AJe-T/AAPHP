import type { DelayBucket } from '@/modules/vendor-mailer/types/booking';

/**
 * Calculates how many hours a docket is delayed based on EDD vs today,
 * and assigns it to a delay bucket.
 *
 * Bucket logic (comparing EDD date to today's date at midnight):
 *   today   — EDD >= today (on-time or due today)
 *   24h     — EDD was yesterday (0 < diff_days <= 1)
 *   48h     — EDD was 2 days ago (1 < diff_days <= 2)
 *   72h     — EDD was 3 days ago (2 < diff_days <= 3)
 *   72+     — EDD was >3 days ago (diff_days > 3)
 */
export function computeDelayBucket(
  eddIso: string | undefined,
  referenceDate?: Date,
): { bucket: DelayBucket; delayHours: number } | null {
  if (!eddIso) return null;

  // Parse YYYY-MM-DD
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(eddIso);
  if (!match) return null;

  const eddDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(eddDate.getTime())) return null;

  const now = referenceDate ?? new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eddMidnight = new Date(eddDate.getFullYear(), eddDate.getMonth(), eddDate.getDate());

  const diffMs = todayMidnight.getTime() - eddMidnight.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  let bucket: DelayBucket;
  if (diffHours <= 0) {
    bucket = 'today';
  } else if (diffHours <= 24) {
    bucket = '24h';
  } else if (diffHours <= 48) {
    bucket = '48h';
  } else if (diffHours <= 72) {
    bucket = '72h';
  } else {
    bucket = '72+';
  }

  return { bucket, delayHours: Math.max(0, diffHours) };
}

