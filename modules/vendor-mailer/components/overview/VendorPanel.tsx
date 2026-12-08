'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { VendorRow } from '@/modules/vendor-mailer/lib/insights';
import { cn } from '@/lib/utils';
import { fmt, Panel, pct, STATUS_FILL, Tip } from './charts';

const TOP_N = 8;

/** Thin delivered / undelivered / unknown bar for one vendor, hover for numbers. */
function DeliveryMix({ row }: { row: VendorRow }) {
  const unknown = row.total - row.delivered - row.undelivered;
  const parts = [
    { label: 'Delivered', count: row.delivered, fill: STATUS_FILL.delivered },
    { label: 'Undelivered', count: row.undelivered, fill: STATUS_FILL.undelivered },
    { label: 'Unknown', count: unknown, fill: STATUS_FILL.unknown },
  ].filter((p) => p.count > 0);
  return (
    <div className="flex h-2 w-full gap-[2px]">
      {parts.map((p) => (
        <div key={p.label} className="group relative first:rounded-l-full last:rounded-r-full" style={{ width: `${(p.count / row.total) * 100}%` }}>
          <div className={cn('h-full rounded-[inherit]', p.fill)} />
          <Tip>
            {p.label}: {fmt(p.count)} ({pct(p.count, row.total)})
          </Tip>
        </div>
      ))}
    </div>
  );
}

/** Vendors ranked by open follow-ups — who to chase first. */
export function VendorPanel({ vendors }: { vendors: VendorRow[] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const shown = isExpanded ? vendors : vendors.slice(0, TOP_N);

  return (
    <Panel
      title="Vendors"
      subtitle={`${fmt(vendors.length)} vendors · most follow-ups first`}
      className="lg:col-span-12"
      action={
        vendors.length > TOP_N && (
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded((v) => !v)}>
            {isExpanded ? 'Show top 8' : `Show all ${vendors.length}`}
          </Button>
        )
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="py-2 pr-4 font-medium">Vendor</th>
              <th className="py-2 pr-4 text-right font-medium">Bookings</th>
              <th className="py-2 pr-4 font-medium">Delivery mix</th>
              <th className="py-2 pr-4 text-right font-medium">Undelivered</th>
              <th className="py-2 pr-4 text-right font-medium">Pickup pending</th>
              <th className="py-2 text-right font-medium">No email</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((v) => (
              <tr key={v.vendor} className="border-t">
                <td className="max-w-56 truncate py-2 pr-4 font-medium" title={v.vendor}>
                  {v.vendor}
                </td>
                <td className="py-2 pr-4 text-right tabular-nums">{fmt(v.total)}</td>
                <td className="w-48 py-2 pr-4">
                  <DeliveryMix row={v} />
                </td>
                <td className="py-2 pr-4 text-right tabular-nums">
                  {v.undelivered > 0 ? <span className="text-red-600 dark:text-red-400">{fmt(v.undelivered)}</span> : '—'}
                </td>
                <td className="py-2 pr-4 text-right tabular-nums">
                  {v.pickupNotScheduled > 0 ? <span className="text-amber-600 dark:text-amber-400">{fmt(v.pickupNotScheduled)}</span> : '—'}
                </td>
                <td className="py-2 text-right tabular-nums">{v.missingEmail > 0 ? fmt(v.missingEmail) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
