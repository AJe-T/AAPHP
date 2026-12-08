'use client';

import type { Booking } from '@/modules/vendor-mailer/types/booking';
import { Panel, fmt } from '@/modules/vendor-mailer/components/overview/charts';

type Props = {
  actionable: Booking[];
};

export function PartnerPerformance({ actionable }: Props) {
  // Build partner stats
  const partnerStats = new Map<string, {
    total: number;
    delayed: number;
    avgDelay: number;
    onTime: number;
    critical: number; // 72h+
  }>();

  for (const b of actionable) {
    const partner = b.partnerName || b.vendorName || '(unknown)';
    const stats = partnerStats.get(partner) || {
      total: 0, delayed: 0, avgDelay: 0, onTime: 0, critical: 0,
    };
    stats.total++;
    if (b.delayBucket === 'today') {
      stats.onTime++;
    } else {
      stats.delayed++;
      stats.avgDelay += b.delayHours || 0;
      if (b.delayBucket === '72h' || b.delayBucket === '72+') {
        stats.critical++;
      }
    }
    partnerStats.set(partner, stats);
  }

  // Compute averages
  const rows = [...partnerStats.entries()]
    .map(([partner, stats]) => ({
      partner,
      ...stats,
      avgDelay: stats.delayed > 0 ? Math.round(stats.avgDelay / stats.delayed) : 0,
      onTimeRate: stats.total > 0 ? Math.round((stats.onTime / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  if (rows.length === 0) {
    return (
      <Panel title="Partner Performance" subtitle="No actionable data">
        <p className="text-sm text-muted-foreground">Upload data to see partner performance.</p>
      </Panel>
    );
  }

  return (
    <Panel title="Partner Performance" subtitle="Comparison across logistics partners">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="px-2 py-2 text-left font-medium text-muted-foreground">Partner</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">Total</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">On-Time</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">Delayed</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">Critical</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">Avg Delay</th>
              <th className="px-2 py-2 text-center font-medium text-muted-foreground">On-Time %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.partner} className="border-t border-border/40 hover:bg-muted/30">
                <td className="px-2 py-2.5 font-medium">{row.partner}</td>
                <td className="px-2 py-2.5 text-center tabular-nums">{fmt(row.total)}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-emerald-600">{fmt(row.onTime)}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-amber-600">{fmt(row.delayed)}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-red-600 font-semibold">{fmt(row.critical)}</td>
                <td className="px-2 py-2.5 text-center tabular-nums">{row.avgDelay > 0 ? `${row.avgDelay}h` : '—'}</td>
                <td className="px-2 py-2.5 text-center">
                  <div className="inline-flex items-center gap-2">
                    <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${row.onTimeRate}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-muted-foreground">{row.onTimeRate}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

