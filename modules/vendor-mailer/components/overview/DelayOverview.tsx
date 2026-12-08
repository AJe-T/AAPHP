'use client';

import {
  DELAY_BUCKETS,
  DELAY_BUCKET_LABELS,
  DELAY_BUCKET_COLORS,
  type BookingCounts,
} from '@/modules/vendor-mailer/types/booking';
import { Panel, StackedBar, BarList, fmt, type Segment } from '@/modules/vendor-mailer/components/overview/charts';

type Props = {
  counts: BookingCounts;
};

export function DelayOverview({ counts }: Props) {
  // Delay bucket stacked bar
  const bucketSegments: Segment[] = DELAY_BUCKETS.map((bucket) => ({
    label: DELAY_BUCKET_LABELS[bucket],
    count: counts.bucketCounts[bucket],
    fill: DELAY_BUCKET_COLORS[bucket],
  }));

  // Docket Status bar list
  const statusItems = Object.entries(counts.statusCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Panel
        title="Delay Distribution"
        subtitle={`${fmt(counts.actionable)} actionable dockets across ${DELAY_BUCKETS.length} buckets`}
      >
        <StackedBar segments={bucketSegments} total={counts.actionable} />
      </Panel>

      <Panel
        title="Docket Status Breakdown"
        subtitle="Actionable dockets by current status"
      >
        {statusItems.length > 0 ? (
          <BarList items={statusItems} total={counts.actionable} />
        ) : (
          <p className="text-sm text-muted-foreground">No status data available.</p>
        )}
      </Panel>
    </div>
  );
}

