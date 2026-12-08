import type { Breakdown } from '@/modules/vendor-mailer/lib/insights';
import { BarList, fmt, Panel } from './charts';

/**
 * One card per low-cardinality sheet column — built from whatever the sheet contains
 * (e.g. Booking type: Booked / Not booked, Shipment: Domestic / International, Origin city).
 */
export function BreakdownPanels({ breakdowns, total }: { breakdowns: Breakdown[]; total: number }) {
  if (breakdowns.length === 0) return null;
  return (
    <section aria-labelledby="breakdowns-title" className="flex flex-col gap-3 lg:col-span-12">
      <div>
        <h2 id="breakdowns-title" className="text-base font-semibold">
          From your sheet
        </h2>
        <p className="text-xs text-muted-foreground">
          Every column with 2–12 distinct values, counted automatically. Blank cells are listed separately.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {breakdowns.map((b) => (
          <Panel
            key={b.column}
            title={b.column}
            subtitle={`${b.items.length} values${b.blank > 0 ? ` · ${fmt(b.blank)} blank` : ''}`}
          >
            <BarList items={b.items} total={total} />
          </Panel>
        ))}
      </div>
    </section>
  );
}
