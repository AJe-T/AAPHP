'use client';

import { ArrowRight, CircleAlert, Copy, MailX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DataQuality } from '@/modules/vendor-mailer/lib/insights';
import type { BookingCounts } from '@/modules/vendor-mailer/types/booking';
import { fmt, Panel, pct, StackedBar, STATUS_FILL } from './charts';

/** Headline: how many bookings need a vendor follow-up, plus sheet problems that block Phase 2 emails. */
export function FollowUpPanel({ counts, quality, onReview }: {
  counts: BookingCounts;
  quality: DataQuality;
  onReview: () => void;
}) {
  const issues = [
    { icon: MailX, label: 'Missing vendor email', count: quality.missingEmail },
    { icon: Copy, label: 'Rows with a duplicate booking ID', count: quality.duplicateIdRows },
    { icon: CircleAlert, label: 'Status unknown (blank or unreadable)', count: counts.deliveryUnknown + counts.pickupUnknown },
  ];
  return (
    <Panel title="Needs follow-up" subtitle="Undelivered or pickup not scheduled" className="lg:col-span-5">
      <div className="flex items-end gap-3">
        <span className="font-heading text-5xl leading-none font-semibold tabular-nums">{fmt(counts.needsAction)}</span>
        <span className="pb-1 text-muted-foreground">
          of {fmt(counts.total)} bookings · {pct(counts.needsAction, counts.total)}
        </span>
      </div>
      <ul className="flex flex-col divide-y rounded-lg border">
        {issues.map(({ icon: Icon, label, count }) => (
          <li key={label} className="flex items-center gap-3 px-3 py-2">
            <Icon className={count > 0 ? 'size-4 text-amber-500' : 'size-4 text-muted-foreground'} aria-hidden />
            <span className="flex-1 text-muted-foreground">{label}</span>
            <span className="font-medium tabular-nums">{fmt(count)}</span>
          </li>
        ))}
      </ul>
      <Button onClick={onReview} className="mt-auto self-start">
        Review {fmt(counts.needsAction)} bookings <ArrowRight aria-hidden />
      </Button>
    </Panel>
  );
}

export function StatusSplitPanel({ counts }: { counts: BookingCounts }) {
  return (
    <Panel title="Status split" subtitle="Every booking, by delivery and by pickup" className="lg:col-span-7">
      <div className="flex flex-1 flex-col justify-center gap-7">
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Delivery</h3>
          <StackedBar
            total={counts.total}
            segments={[
              { label: 'Delivered', count: counts.delivered, fill: STATUS_FILL.delivered },
              { label: 'Undelivered', count: counts.undelivered, fill: STATUS_FILL.undelivered },
              { label: 'Unknown', count: counts.deliveryUnknown, fill: STATUS_FILL.unknown },
            ]}
          />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Pickup</h3>
          <StackedBar
            total={counts.total}
            segments={[
              { label: 'Scheduled', count: counts.pickupScheduled, fill: STATUS_FILL.scheduled },
              { label: 'Not scheduled', count: counts.pickupNotScheduled, fill: STATUS_FILL.notScheduled },
              { label: 'Unknown', count: counts.pickupUnknown, fill: STATUS_FILL.unknown },
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
