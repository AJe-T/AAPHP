import type { Booking, DetectedMapping, SheetRow } from '@/modules/vendor-mailer/types/booking';

/** A column is "categorical" (worth a breakdown chart) if it has 2..12 distinct values. */
export const MAX_BREAKDOWN_VALUES = 12;
/** Above this many distinct booking dates, the timeline groups by month instead of day. */
export const MAX_DAILY_POINTS = 62;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NO_VENDOR = '(no vendor)';

export type CountItem = { label: string; count: number };
export type Breakdown = { column: string; items: CountItem[]; blank: number };

export type VendorRow = {
  vendor: string;
  total: number;
  delivered: number;
  undelivered: number;
  pickupNotScheduled: number;
  missingEmail: number;
};

export type Timeline = { granularity: 'day' | 'month'; points: CountItem[] };

export type DataQuality = { missingEmail: number; duplicateIdRows: number; missingId: number };

/**
 * Count values per column and keep the low-cardinality ones, e.g. "Booking Type"
 * (Booked / Not booked) or "Shipment" (Domestic / International). Values are grouped
 * case-insensitively; the first spelling seen is shown.
 */
export function columnBreakdowns(rows: SheetRow[], headers: string[], skip: Set<string>): Breakdown[] {
  const result: Breakdown[] = [];
  for (const column of headers) {
    if (skip.has(column)) continue;
    const counts = new Map<string, CountItem>();
    let blank = 0;
    let tooMany = false;
    for (const row of rows) {
      const text = String(row.values[column] ?? '').trim();
      if (text === '') {
        blank++;
        continue;
      }
      const key = text.toLowerCase();
      const item = counts.get(key);
      if (item) item.count++;
      else if (counts.size >= MAX_BREAKDOWN_VALUES) {
        tooMany = true;
        break;
      } else counts.set(key, { label: text, count: 1 });
    }
    const items = [...counts.values()];
    const isDates = items.every((i) => ISO_DATE_RE.test(i.label));
    if (tooMany || items.length < 2 || isDates) continue;
    result.push({ column, items: items.sort((a, b) => b.count - a.count), blank });
  }
  return result;
}

/** Columns that never make a useful breakdown (unique per row, or shown elsewhere). */
export function breakdownSkipList(mapping: DetectedMapping): Set<string> {
  const { bookingId, vendorName, vendorEmail, bookingDate, pickupDate } = mapping;
  return new Set([bookingId, vendorName, vendorEmail, bookingDate, pickupDate].filter((c): c is string => !!c));
}

/** Per-vendor totals, vendors with the most follow-ups first. */
export function vendorSummary(bookings: Booking[]): VendorRow[] {
  const byVendor = new Map<string, VendorRow>();
  for (const b of bookings) {
    const vendor = b.vendorName || NO_VENDOR;
    const row = byVendor.get(vendor) ?? {
      vendor, total: 0, delivered: 0, undelivered: 0, pickupNotScheduled: 0, missingEmail: 0,
    };
    row.total++;
    if (b.deliveryStatus === 'delivered') row.delivered++;
    if (b.deliveryStatus === 'undelivered') row.undelivered++;
    if (b.pickupStatus === 'not_scheduled') row.pickupNotScheduled++;
    if (!b.vendorEmail) row.missingEmail++;
    byVendor.set(vendor, row);
  }
  const followUps = (v: VendorRow) => v.undelivered + v.pickupNotScheduled;
  return [...byVendor.values()].sort((a, b) => followUps(b) - followUps(a) || b.total - a.total);
}

/** Bookings per booking date (by day, or by month for long ranges). Non-date values are ignored. */
export function bookingsTimeline(bookings: Booking[]): Timeline {
  const byDay = new Map<string, number>();
  for (const b of bookings) {
    if (b.bookingDate && ISO_DATE_RE.test(b.bookingDate)) {
      byDay.set(b.bookingDate, (byDay.get(b.bookingDate) ?? 0) + 1);
    }
  }
  const granularity = byDay.size > MAX_DAILY_POINTS ? 'month' : 'day';
  const grouped = new Map<string, number>();
  for (const [day, count] of byDay) {
    const key = granularity === 'month' ? day.slice(0, 7) : day;
    grouped.set(key, (grouped.get(key) ?? 0) + count);
  }
  const points = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, count]) => ({ label, count }));
  return { granularity, points };
}

export function dataQuality(bookings: Booking[]): DataQuality {
  const idCounts = new Map<string, number>();
  for (const b of bookings) if (b.bookingId) idCounts.set(b.bookingId, (idCounts.get(b.bookingId) ?? 0) + 1);
  let duplicateIdRows = 0;
  for (const n of idCounts.values()) if (n > 1) duplicateIdRows += n;
  return {
    missingEmail: bookings.filter((b) => !b.vendorEmail).length,
    duplicateIdRows,
    missingId: bookings.filter((b) => !b.bookingId).length,
  };
}
