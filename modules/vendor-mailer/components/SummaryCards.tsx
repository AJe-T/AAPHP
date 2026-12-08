'use client';

import { CalendarCheck, CalendarX, Package, PackageCheck, PackageX, type LucideIcon } from 'lucide-react';
import { cn, FOCUS_RING } from '@/lib/utils';
import type { BookingCounts, StatusFilter } from '@/modules/vendor-mailer/types/booking';

type CardDef = {
  filter: StatusFilter;
  label: string;
  icon: LucideIcon;
  count: (c: BookingCounts) => number;
  tone: { chip: string; bar: string }; // docs/Design-system.md status colours
};

const CARDS: CardDef[] = [
  {
    filter: 'all', label: 'Total bookings', icon: Package, count: (c) => c.total,
    tone: { chip: 'bg-primary/10 text-primary', bar: 'bg-primary' },
  },
  {
    filter: 'delivered', label: 'Delivered', icon: PackageCheck, count: (c) => c.delivered,
    tone: { chip: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
  },
  {
    filter: 'undelivered', label: 'Undelivered', icon: PackageX, count: (c) => c.undelivered,
    tone: { chip: 'bg-red-500/12 text-red-600 dark:text-red-400', bar: 'bg-red-500' },
  },
  {
    filter: 'pickup_scheduled', label: 'Pickup scheduled', icon: CalendarCheck, count: (c) => c.pickupScheduled,
    tone: { chip: 'bg-sky-500/12 text-sky-600 dark:text-sky-400', bar: 'bg-sky-500' },
  },
  {
    filter: 'pickup_not_scheduled', label: 'Pickup not scheduled', icon: CalendarX, count: (c) => c.pickupNotScheduled,
    tone: { chip: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
  },
];

type SummaryCardsProps = {
  counts: BookingCounts;
  activeFilter: StatusFilter | null; // null = no card highlighted (e.g. on the Overview tab)
  onSelect: (filter: StatusFilter) => void;
};

function share(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

/** Five KPI tiles; clicking one opens the Bookings table with that filter. */
export function SummaryCards({ counts, activeFilter, onSelect }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {CARDS.map((card) => {
        const value = card.count(counts);
        const percent = share(value, counts.total);
        const isActive = activeFilter === card.filter;
        const Icon = card.icon;
        return (
          <button
            key={card.filter}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(card.filter)}
            className={cn(
              'surface group flex flex-col gap-3 p-4 text-left transition duration-200',
              'hover:-translate-y-0.5 hover:border-primary/40',
              isActive && 'border-primary/60 ring-2 ring-primary/40',
              FOCUS_RING,
            )}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">{card.label}</span>
              <span className={cn('flex size-8 items-center justify-center rounded-lg', card.tone.chip)}>
                <Icon className="size-4" aria-hidden />
              </span>
            </span>
            <span className="font-heading text-[30px] leading-none font-semibold tabular-nums">
              {value.toLocaleString('en-IN')}
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="h-1 w-full overflow-hidden rounded-full bg-muted">
                <span className={cn('block h-full rounded-full', card.tone.bar)} style={{ width: `${percent}%` }} />
              </span>
              <span className="text-xs text-muted-foreground">
                {card.filter === 'all'
                  ? `${counts.needsAction.toLocaleString('en-IN')} need follow-up`
                  : `${percent}% of total`}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
