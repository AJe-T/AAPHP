import type { Timeline } from '@/modules/vendor-mailer/lib/insights';
import { fmt, Panel, Tip } from './charts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function shortLabel(key: string, granularity: Timeline['granularity']): string {
  const [y, m, d] = key.split('-');
  const month = MONTHS[Number(m) - 1];
  return granularity === 'month' ? `${month} ${y.slice(2)}` : `${Number(d)} ${month}`;
}

/** Bookings per booking date — single series column chart with a hover value per column. */
export function TimelinePanel({ timeline }: { timeline: Timeline }) {
  const { points, granularity } = timeline;
  if (points.length < 2) return null; // no booking-date column, or a single day: nothing to trend

  const max = Math.max(...points.map((p) => p.count));
  const total = points.reduce((sum, p) => sum + p.count, 0);
  const tickEvery = Math.ceil(points.length / 8);

  return (
    <Panel
      title="Bookings over time"
      subtitle={`By booking date, per ${granularity} · ${fmt(total)} bookings · peak ${fmt(max)}`}
      className="lg:col-span-12"
    >
      <div className="flex flex-col gap-2">
        <div className="relative flex h-44 items-end gap-[2px] border-b border-border">
          <span className="absolute -top-1 left-0 text-[11px] text-muted-foreground tabular-nums">{fmt(max)}</span>
          {points.map((p) => (
            <div key={p.label} className="group relative flex h-full flex-1 items-end justify-center">
              <div
                className="w-full max-w-10 rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
                style={{ height: `${Math.max(2, (p.count / max) * 100)}%` }}
                aria-label={`${p.label}: ${p.count} bookings`}
              />
              <Tip>
                {p.label} · {fmt(p.count)} bookings
              </Tip>
            </div>
          ))}
        </div>
        <div className="flex gap-[2px] text-[11px] text-muted-foreground">
          {points.map((p, i) => (
            <span key={p.label} className="flex-1 truncate text-center">
              {i % tickEvery === 0 ? shortLabel(p.label, granularity) : ''}
            </span>
          ))}
        </div>
      </div>
    </Panel>
  );
}
