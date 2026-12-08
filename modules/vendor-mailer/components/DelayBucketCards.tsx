'use client';

import { cn } from '@/lib/utils';
import {
  DELAY_BUCKETS,
  DELAY_BUCKET_LABELS,
  DELAY_BUCKET_COLORS,
  DELAY_BUCKET_TEXT_COLORS,
  type BookingCounts,
  type DelayBucket,
} from '@/modules/vendor-mailer/types/booking';
import { Clock, AlertTriangle, AlertOctagon, Flame, CheckCircle } from 'lucide-react';

const ICONS: Record<DelayBucket, React.ReactNode> = {
  today: <CheckCircle className="size-4" />,
  '24h': <Clock className="size-4" />,
  '48h': <AlertTriangle className="size-4" />,
  '72h': <AlertOctagon className="size-4" />,
  '72+': <Flame className="size-4" />,
};

type Props = {
  counts: BookingCounts;
  activeBucket: DelayBucket | null;
  onSelect: (bucket: DelayBucket | null) => void;
};

export function DelayBucketCards({ counts, activeBucket, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {DELAY_BUCKETS.map((bucket) => {
        const count = counts.bucketCounts[bucket];
        const isActive = activeBucket === bucket;
        return (
          <button
            key={bucket}
            onClick={() => onSelect(isActive ? null : bucket)}
            className={cn(
              'surface flex flex-col gap-1.5 rounded-xl p-4 text-left transition-all hover:ring-2 hover:ring-primary/40',
              isActive && 'ring-2 ring-primary shadow-md',
            )}
          >
            <div className="flex items-center gap-2">
              <span className={cn('rounded-md p-1', DELAY_BUCKET_COLORS[bucket], 'text-white')}>
                {ICONS[bucket]}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {DELAY_BUCKET_LABELS[bucket]}
              </span>
            </div>
            <span className={cn('text-2xl font-bold tabular-nums', DELAY_BUCKET_TEXT_COLORS[bucket])}>
              {count.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-muted-foreground">
              {count === 1 ? 'docket' : 'dockets'}
            </span>
          </button>
        );
      })}
    </div>
  );
}

