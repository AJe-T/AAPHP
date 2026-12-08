// Data model from docs/TRD.md §2. Keep in sync with the TRD.

export type PickupStatus = 'scheduled' | 'not_scheduled' | 'unknown';
export type DeliveryStatus = 'delivered' | 'undelivered' | 'unknown';

/** The 5 target docket statuses that indicate an actionable shipment. */
export const ACTIONABLE_DOCKET_STATUSES = [
  'In Transit',
  'Picked from sender',
  'Out for Delivery',
  'Undelivered',
  'Arrived at Destination Processing Center/Hub',
] as const;

export type ActionableDocketStatus = (typeof ACTIONABLE_DOCKET_STATUSES)[number];

/** Hourly delay buckets based on EDD vs today. */
export const DELAY_BUCKETS = ['today', '24h', '48h', '72h', '72+'] as const;
export type DelayBucket = (typeof DELAY_BUCKETS)[number];

export const DELAY_BUCKET_LABELS: Record<DelayBucket, string> = {
  today: 'Today / On-time',
  '24h': '24h Delay',
  '48h': '48h Delay',
  '72h': '72h Delay',
  '72+': '72+ Delay',
};

export const DELAY_BUCKET_COLORS: Record<DelayBucket, string> = {
  today: 'bg-emerald-500',
  '24h': 'bg-amber-400',
  '48h': 'bg-orange-500',
  '72h': 'bg-red-500',
  '72+': 'bg-red-700',
};

export const DELAY_BUCKET_TEXT_COLORS: Record<DelayBucket, string> = {
  today: 'text-emerald-600 dark:text-emerald-400',
  '24h': 'text-amber-600 dark:text-amber-400',
  '48h': 'text-orange-600 dark:text-orange-400',
  '72h': 'text-red-600 dark:text-red-400',
  '72+': 'text-red-800 dark:text-red-300',
};

export type Booking = {
  rowIndex: number; // original row number in the sheet
  bookingId: string;
  bookingDate?: string;
  vendorName: string;
  vendorEmail?: string;
  origin?: string;
  destination?: string;
  pickupDate?: string;
  pickupStatus: PickupStatus;
  deliveryStatus: DeliveryStatus;
  // Avaan-specific fields
  docketStatus?: string;
  estimatedDeliveryDate?: string;
  actualPickupDate?: string;
  partnerDocketNo?: string;
  partnerName?: string;
  consigneeName?: string;
  consigneeAddress?: string;
  consigneeContact?: string;
  consignorName?: string;
  fromCity?: string;
  toCity?: string;
  serviceType?: string;
  chargedWeight?: number;
  noOfPackets?: number;
  delayBucket?: DelayBucket;
  delayHours?: number;
  /** True when the docket passes all 3 actionable filters. */
  isActionable: boolean;
  raw: Record<string, unknown>; // untouched original row
};

export type ColumnMapping = {
  bookingId: string;
  vendorName: string;
  vendorEmail?: string;
  bookingDate?: string;
  origin?: string;
  destination?: string;
  pickupStatus?: string; // column with a status text
  pickupDate?: string; // OR a column with a pickup date
  deliveryStatus: string;
  // Avaan-specific mappings
  docketStatus?: string;
  estimatedDeliveryDate?: string;
  actualPickupDate?: string;
  partnerDocketNo?: string;
  partnerName?: string;
  consigneeName?: string;
  consigneeAddress?: string;
  consigneeContact?: string;
  consignorName?: string;
  fromCity?: string;
  toCity?: string;
  serviceType?: string;
  chargedWeight?: string;
  noOfPackets?: string;
};

export type ValueMapping = {
  deliveredValues: string[]; // e.g. ["delivered", "dlvd", "pod received"]
  pickupScheduledValues: string[]; // e.g. ["scheduled", "yes", "assigned"]
};

export type EmailType = 'undelivered' | 'pickup_not_scheduled';

export type SendLog = {
  id: string;
  bookingId: string;
  vendorEmail: string;
  type: EmailType;
  sentAt: string; // ISO
  status: 'sent' | 'failed';
  error?: string;
};

/** The way to group emails for the vendor mailer. */
export type EmailGroupBy = 'partner' | 'docketStatus' | 'delayBucket';

/** A template for generating vendor follow-up emails. */
export type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  body: string;
  groupBy: EmailGroupBy;
  updatedAt: string; // ISO
};

// ---- Phase 1 additions (not in the TRD data model) ----

/** One cell value after parsing: dates are already `YYYY-MM-DD` strings. */
export type CellValue = string | number | boolean;

/** A non-empty sheet row plus its 1-based row number in the original sheet. */
export type SheetRow = {
  rowNumber: number;
  values: Record<string, CellValue>;
};

/** Auto-detect may not find every column; Phase 2 adds a mapping dialog. */
export type DetectedMapping = Partial<ColumnMapping>;

export type StatusFilter =
  | 'all'
  | 'delivered'
  | 'undelivered'
  | 'pickup_scheduled'
  | 'pickup_not_scheduled'
  | 'both'
  | 'actionable';

export type BookingCounts = {
  total: number;
  delivered: number;
  undelivered: number;
  deliveryUnknown: number;
  pickupScheduled: number;
  pickupNotScheduled: number;
  pickupUnknown: number;
  needsAction: number;
  actionable: number;
  bucketCounts: Record<DelayBucket, number>;
  partnerBuckets: Record<string, Record<DelayBucket, number>>;
  statusCounts: Record<string, number>;
};

/** Return shape for expected failures in lib/ (see docs/Code-style.md). */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };
