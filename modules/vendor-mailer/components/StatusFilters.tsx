'use client';

import { cn, FOCUS_RING } from '@/lib/utils';
import type { BookingCounts, StatusFilter } from '@/modules/vendor-mailer/types/booking';

type Chip = { filter: StatusFilter; label: string; title?: string; count: (c: BookingCounts) => number };

const CHIPS: Chip[] = [
  { filter: 'all', label: 'All', count: (c) => c.total },
  { filter: 'undelivered', label: 'Undelivered', count: (c) => c.undelivered },
  { filter: 'pickup_not_scheduled', label: 'Pickup not scheduled', count: (c) => c.pickupNotScheduled },
  {
    filter: 'both',
    label: 'Both',
    title: 'Every booking that needs a follow-up: undelivered or pickup not scheduled',
    count: (c) => c.needsAction,
  },
];

type StatusFiltersProps = {
  counts: BookingCounts;
  activeFilter: StatusFilter;
  onSelect: (filter: StatusFilter) => void;
};

export function StatusFilters({ counts, activeFilter, onSelect }: StatusFiltersProps) {
  return (
    <div role="group" aria-label="Status filter" className="flex flex-wrap gap-2">
      {CHIPS.map((chip) => {
        const isActive = activeFilter === chip.filter;
        return (
          <button
            key={chip.filter}
            type="button"
            title={chip.title}
            aria-pressed={isActive}
            onClick={() => onSelect(chip.filter)}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-full border px-3 font-medium transition-colors',
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card text-foreground hover:bg-muted',
              FOCUS_RING,
            )}
          >
            {chip.label}
            <span className={cn('tabular-nums', isActive ? 'opacity-80' : 'text-muted-foreground')}>
              {chip.count(counts).toLocaleString('en-IN')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
