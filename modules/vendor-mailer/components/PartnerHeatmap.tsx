'use client';

import { cn } from '@/lib/utils';
import {
  DELAY_BUCKETS,
  DELAY_BUCKET_LABELS,
  type BookingCounts,
  type DelayBucket,
} from '@/modules/vendor-mailer/types/booking';
import { Panel } from '@/modules/vendor-mailer/components/overview/charts';

type Props = {
  counts: BookingCounts;
};

export function PartnerHeatmap({ counts }: Props) {
  const partners = Object.keys(counts.partnerBuckets).sort((a, b) => {
    const totalA = Object.values(counts.partnerBuckets[a]).reduce((s, v) => s + v, 0);
    const totalB = Object.values(counts.partnerBuckets[b]).reduce((s, v) => s + v, 0);
    return totalB - totalA;
  });

  if (partners.length === 0) {
    return (
      <Panel title="Partner × Delay Heatmap" subtitle="No actionable dockets">
        <p className="text-sm text-muted-foreground">Upload data with actionable dockets to see this view.</p>
      </Panel>
    );
  }

  const maxCount = Math.max(
    1,
    ...partners.flatMap((p) => DELAY_BUCKETS.map((b) => counts.partnerBuckets[p]?.[b] || 0)),
  );

  function cellOpacity(count: number): number {
    if (count === 0) return 0;
    return 0.2 + (count / maxCount) * 0.8;
  }

  return (
    <Panel title="Partner × Delay Heatmap" subtitle="Darker = more dockets in that bucket">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Partner</th>
              {DELAY_BUCKETS.map((bucket) => (
                <th key={bucket} className="px-2 py-1.5 text-center font-medium text-muted-foreground">
                  {DELAY_BUCKET_LABELS[bucket].replace(' / On-time', '')}
                </th>
              ))}
              <th className="px-2 py-1.5 text-center font-medium text-muted-foreground">Total</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => {
              const row = counts.partnerBuckets[partner];
              const total = DELAY_BUCKETS.reduce((s, b) => s + (row[b] || 0), 0);
              return (
                <tr key={partner} className="border-t border-border/40">
                  <td className="px-2 py-2 font-medium">{partner}</td>
                  {DELAY_BUCKETS.map((bucket) => {
                    const count = row[bucket] || 0;
                    const colors: Record<DelayBucket, string> = {
                      today: 'bg-emerald-500',
                      '24h': 'bg-amber-400',
                      '48h': 'bg-orange-500',
                      '72h': 'bg-red-500',
                      '72+': 'bg-red-700',
                    };
                    return (
                      <td key={bucket} className="px-2 py-2 text-center">
                        {count > 0 ? (
                          <span
                            className={cn(
                              'inline-flex min-w-[2rem] items-center justify-center rounded-md px-2 py-0.5 text-xs font-semibold text-white',
                              colors[bucket],
                            )}
                            style={{ opacity: cellOpacity(count) }}
                          >
                            {count}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground/40">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center font-bold tabular-nums">{total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

