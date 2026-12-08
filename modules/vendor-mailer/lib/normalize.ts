import type {
  Booking,
  DeliveryStatus,
  DetectedMapping,
  PickupStatus,
  SheetRow,
  ValueMapping,
} from '@/modules/vendor-mailer/types/booking';
import { ACTIONABLE_DOCKET_STATUSES } from '../types/booking.ts';
import { toIsoDate } from './dates.ts';
import { computeDelayBucket } from './delays.ts';

/** Phase 1 defaults; Phase 2 lets the user edit these in the value-mapping dialog. */
export const DEFAULT_VALUE_MAPPING: ValueMapping = {
  deliveredValues: ['delivered', 'dlvd', 'pod received'],
  pickupScheduledValues: ['scheduled', 'yes', 'assigned'],
};

const clean = (value: unknown): string => String(value ?? '').trim().toLowerCase();
const toSet = (values: string[]) => new Set(values.map(clean));

function text(row: SheetRow, column: string | undefined): string {
  return column ? String(row.values[column] ?? '').trim() : '';
}

function optionalText(row: SheetRow, column: string | undefined): string | undefined {
  return text(row, column) || undefined;
}

function optionalNumber(row: SheetRow, column: string | undefined): number | undefined {
  if (!column) return undefined;
  const v = row.values[column];
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/** Exact match after trim + lowercase, so "Not delivered" is never read as delivered. */
export function deliveryStatusOf(value: unknown, delivered: Set<string>): DeliveryStatus {
  const v = clean(value);
  if (v === '') return 'unknown';
  return delivered.has(v) ? 'delivered' : 'undelivered';
}

function pickupOf(
  row: SheetRow,
  mapping: DetectedMapping,
  scheduled: Set<string>,
): { pickupStatus: PickupStatus; pickupDate?: string } {
  if (mapping.pickupDate) {
    const value = row.values[mapping.pickupDate];
    if (clean(value) === '') return { pickupStatus: 'not_scheduled' };
    const date = toIsoDate(value);
    // Text like "TBD" in a date column is neither a date nor blank → unknown, never dropped.
    return date ? { pickupStatus: 'scheduled', pickupDate: date } : { pickupStatus: 'unknown' };
  }
  if (mapping.pickupStatus) {
    const v = clean(row.values[mapping.pickupStatus]);
    if (v === '') return { pickupStatus: 'unknown' };
    return { pickupStatus: scheduled.has(v) ? 'scheduled' : 'not_scheduled' };
  }
  return { pickupStatus: 'unknown' };
}

/** lowercased + whitespace-collapsed status → canonical spelling (templates key on it). */
const statusKey = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
const CANONICAL_STATUS = new Map<string, string>(ACTIONABLE_DOCKET_STATUSES.map((s) => [statusKey(s), s]));

/** "in  transit " → "In Transit"; non-target statuses are returned as-is. */
export function canonicalDocketStatus(value: string | undefined): string | undefined {
  return value ? (CANONICAL_STATUS.get(statusKey(value)) ?? value) : undefined;
}

/** Check if a docket passes all 3 actionable filters. */
function isActionableDocket(
  docketStatus: string | undefined,
  actualPickupDate: string | undefined,
  partnerDocketNo: string | undefined,
): boolean {
  if (!docketStatus || !CANONICAL_STATUS.has(statusKey(docketStatus))) return false;
  if (!actualPickupDate) return false;
  if (!partnerDocketNo) return false;
  return true;
}

/** Raw sheet rows + column mapping → bookings with computed statuses (TRD §3). */
export function normalize(
  rows: SheetRow[],
  mapping: DetectedMapping,
  valueMapping: ValueMapping = DEFAULT_VALUE_MAPPING,
): Booking[] {
  const delivered = toSet(valueMapping.deliveredValues);
  const scheduled = toSet(valueMapping.pickupScheduledValues);

  return rows.map((row) => {
    const bookingDateRaw = mapping.bookingDate ? row.values[mapping.bookingDate] : undefined;
    const docketStatus = canonicalDocketStatus(optionalText(row, mapping.docketStatus));
    const actualPickupDateRaw = optionalText(row, mapping.actualPickupDate);
    const actualPickupDate = actualPickupDateRaw ? (toIsoDate(actualPickupDateRaw) ?? actualPickupDateRaw) : undefined;
    const partnerDocketNo = optionalText(row, mapping.partnerDocketNo);
    const eddRaw = optionalText(row, mapping.estimatedDeliveryDate);
    const estimatedDeliveryDate = eddRaw ? (toIsoDate(eddRaw) ?? eddRaw) : undefined;

    const actionable = isActionableDocket(docketStatus, actualPickupDate, partnerDocketNo);
    const delay = actionable ? computeDelayBucket(estimatedDeliveryDate) : null;

    return {
      rowIndex: row.rowNumber,
      bookingId: text(row, mapping.bookingId),
      bookingDate: toIsoDate(bookingDateRaw) ?? optionalText(row, mapping.bookingDate),
      vendorName: text(row, mapping.vendorName),
      vendorEmail: optionalText(row, mapping.vendorEmail),
      origin: optionalText(row, mapping.origin),
      destination: optionalText(row, mapping.destination),
      ...pickupOf(row, mapping, scheduled),
      deliveryStatus: mapping.deliveryStatus
        ? deliveryStatusOf(row.values[mapping.deliveryStatus], delivered)
        : 'unknown',
      // Avaan-specific
      docketStatus,
      estimatedDeliveryDate,
      actualPickupDate,
      partnerDocketNo,
      partnerName: optionalText(row, mapping.partnerName),
      consigneeName: optionalText(row, mapping.consigneeName),
      consigneeAddress: optionalText(row, mapping.consigneeAddress),
      consigneeContact: optionalText(row, mapping.consigneeContact),
      consignorName: optionalText(row, mapping.consignorName),
      fromCity: optionalText(row, mapping.fromCity),
      toCity: optionalText(row, mapping.toCity),
      serviceType: optionalText(row, mapping.serviceType),
      chargedWeight: optionalNumber(row, mapping.chargedWeight),
      noOfPackets: optionalNumber(row, mapping.noOfPackets),
      delayBucket: delay?.bucket,
      delayHours: delay?.delayHours,
      isActionable: actionable,
      raw: row.values,
    };
  });
}
