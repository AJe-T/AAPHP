import { cn } from '@/lib/utils';

/** Status fills: the same hue as the status badges, so colour means the same thing everywhere. */
export const STATUS_FILL = {
  delivered: 'bg-emerald-500',
  undelivered: 'bg-red-500',
  scheduled: 'bg-sky-500',
  notScheduled: 'bg-amber-500',
  unknown: 'bg-slate-400 dark:bg-slate-500',
} as const;

export function pct(part: number, total: number): string {
  if (total === 0) return '0%';
  const value = (part / total) * 100;
  return `${value < 10 && value > 0 ? value.toFixed(1) : Math.round(value)}%`;
}

export const fmt = (n: number) => n.toLocaleString('en-IN');

/** Hover tooltip shown above a mark. Parent needs `group relative`. */
export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100"
    >
      {children}
    </span>
  );
}

export type Segment = { label: string; count: number; fill: string };

/** One horizontal bar split into status segments (2px gaps, rounded ends) + a legend with counts. */
export function StackedBar({ segments, total }: { segments: Segment[]; total: number }) {
  const visible = segments.filter((s) => s.count > 0);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-3 w-full gap-[2px]" role="img" aria-label={segments.map((s) => `${s.label} ${s.count}`).join(', ')}>
        {total === 0 && <div className="h-full w-full rounded bg-muted" />}
        {visible.map((s) => (
          <div key={s.label} className="group relative h-full first:rounded-l last:rounded-r" style={{ width: `${(s.count / total) * 100}%` }}>
            <div className={cn('h-full w-full rounded-[inherit] transition-opacity group-hover:opacity-80', s.fill)} />
            <Tip>
              {s.label}: {fmt(s.count)} ({pct(s.count, total)})
            </Tip>
          </div>
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className={cn('size-2.5 rounded-sm', s.fill)} aria-hidden />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="font-medium tabular-nums">{fmt(s.count)}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{pct(s.count, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars, single hue (one series → no legend; the card title names it). */
export function BarList({ items, total }: { items: { label: string; count: number }[]; total: number }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.label} className="group relative grid grid-cols-[1fr_auto] items-center gap-3 rounded-md px-1 py-1 hover:bg-muted/60">
          <div className="relative min-w-0">
            <div className="absolute inset-y-0 left-0 rounded bg-primary/15" style={{ width: `${(item.count / max) * 100}%` }} aria-hidden />
            <span className="relative block truncate px-2 py-0.5" title={item.label}>
              {item.label}
            </span>
          </div>
          <span className="flex items-baseline gap-2 tabular-nums">
            <span className="font-medium">{fmt(item.count)}</span>
            <span className="w-11 text-right text-xs text-muted-foreground">{pct(item.count, total)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Panel({ title, subtitle, action, className, children }: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('surface flex flex-col gap-4 p-5', className)}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
