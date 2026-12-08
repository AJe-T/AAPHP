import type { ColumnMapping, DetectedMapping } from '@/modules/vendor-mailer/types/booking';

export const REQUIRED_FIELDS = ['bookingId', 'vendorName', 'deliveryStatus'] as const;
export type RequiredField = (typeof REQUIRED_FIELDS)[number];

export const FIELD_LABELS: Record<keyof ColumnMapping, string> = {
  bookingId: 'Booking ID',
  vendorName: 'Vendor name',
  vendorEmail: 'Vendor email',
  bookingDate: 'Booking date',
  origin: 'Origin',
  destination: 'Destination',
  pickupStatus: 'Pickup status',
  pickupDate: 'Pickup date',
  deliveryStatus: 'Delivery status',
  docketStatus: 'Docket status',
  estimatedDeliveryDate: 'Estimated delivery date',
  actualPickupDate: 'Actual pickup date',
  partnerDocketNo: 'Partner docket no',
  partnerName: 'Partner name',
  consigneeName: 'Consignee name',
  consigneeAddress: 'Consignee address',
  consigneeContact: 'Consignee contact',
  consignorName: 'Consignor name',
  fromCity: 'From city',
  toCity: 'To city',
  serviceType: 'Service type',
  chargedWeight: 'Charged weight',
  noOfPackets: 'No of packets',
};

type Matcher = (key: string) => boolean;

const NOT_A_STATUS = /date|time|address|addr|location|city|pin|contact|phone|name|remark/;

/**
 * Field → matchers, strongest first. Fields are claimed in this order and a header
 * is used at most once, so e.g. "Vendor Email" is never also taken as the vendor name.
 * Keys are lowercased headers with everything but a-z/0-9 removed ("Pick-up Date" → "pickupdate").
 */
const RULES: [keyof ColumnMapping, Matcher[]][] = [
  // Avaan-specific columns (highest priority)
  ['docketStatus', [
    (k) => k === 'docketstatus',
    (k) => k.includes('docket') && k.includes('status') && !k.includes('partner'),
  ]],
  ['estimatedDeliveryDate', [
    (k) => k === 'estimateddeliverydate',
    (k) => k.includes('estimated') && k.includes('deliver') && k.includes('date'),
    (k) => k === 'edd',
  ]],
  ['actualPickupDate', [
    (k) => k === 'actualpickupdate',
    (k) => k.includes('actual') && k.includes('pickup') && k.includes('date'),
  ]],
  ['partnerDocketNo', [
    (k) => k === 'partnerdocketno',
    (k) => k.includes('partner') && k.includes('docket') && /no|num|number/.test(k),
  ]],
  ['partnerName', [
    (k) => k === 'partnername',
    (k) => k.includes('partner') && k.includes('name'),
  ]],
  ['consigneeName', [
    (k) => k === 'consigneename',
    (k) => k.includes('consignee') && k.includes('name'),
  ]],
  ['consigneeAddress', [
    (k) => k === 'consigneeaddress',
    (k) => k.includes('consignee') && k.includes('address'),
  ]],
  ['consigneeContact', [
    (k) => k === 'consigneecontactnumber',
    (k) => k.includes('consignee') && /contact|phone|mobile/.test(k),
  ]],
  ['consignorName', [
    (k) => k === 'consignorname',
    (k) => k.includes('consignor') && k.includes('name'),
  ]],
  ['fromCity', [
    (k) => k === 'fromcity',
    (k) => k.includes('from') && k.includes('city'),
  ]],
  ['toCity', [
    (k) => k === 'tocity',
    (k) => k.includes('to') && k.includes('city'),
  ]],
  ['serviceType', [
    (k) => k === 'servicetype',
    (k) => k.includes('service') && k.includes('type'),
  ]],
  ['chargedWeight', [
    (k) => k === 'chargedweight',
    (k) => k.includes('charged') && k.includes('weight'),
  ]],
  ['noOfPackets', [
    (k) => k === 'noofpackets',
    (k) => /packets|package|pkg/.test(k) && /no|num|count/.test(k),
  ]],
  // Original generic columns
  // Only vendor/partner mail columns — a bare "mail" match picked up "Customer Email".
  ['vendorEmail', [(k) => /vendor|partner/.test(k) && k.includes('mail')]],
  ['vendorName', [(k) => k.includes('vendor'), (k) => /transporter|carrier/.test(k)]],
  [
    'bookingId',
    [
      (k) => /booking|awb|docket/.test(k) && /id|no|num|ref|code/.test(k) && !k.includes('date'),
      (k) => /booking|awb|docket/.test(k) && !/date|status/.test(k),
    ],
  ],
  ['bookingDate', [(k) => k.includes('booking') && k.includes('date'), (k) => k === 'date']],
  ['origin', [(k) => k.includes('origin') || k === 'from']],
  ['destination', [(k) => k.includes('destination') || k === 'to' || k === 'dest']],
  ['pickupDate', [(k) => k.includes('pickup') && k.includes('date')]],
  ['pickupStatus', [(k) => k.includes('pickup') && /status|sched/.test(k) && !/date|slot/.test(k)]],
  [
    'deliveryStatus',
    [
      (k) => k.includes('deliver') && k.includes('status'),
      (k) => k.includes('deliver') && !NOT_A_STATUS.test(k),
      (k) => k === 'status',
    ],
  ],
];

const toKey = (header: string) => header.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Guesses which sheet column holds each booking field (TRD §3 auto-detect rules). */
export function autoDetect(headers: string[]): {
  mapping: DetectedMapping;
  missing: RequiredField[];
} {
  const used = new Set<string>();
  const mapping: DetectedMapping = {};

  for (const [field, matchers] of RULES) {
    for (const matches of matchers) {
      const header = headers.find((h) => !used.has(h) && matches(toKey(h)));
      if (header) {
        mapping[field] = header;
        used.add(header);
        break;
      }
    }
  }

  // If partnerName was found but vendorName wasn't, use partnerName as vendorName
  if (!mapping.vendorName && mapping.partnerName) {
    mapping.vendorName = mapping.partnerName;
  }
  // Avaan sheets: "Docket Status" is the real delivery status ("Delivered", "In Transit"…).
  // Without this, deliveryStatus fell through to "Delivery Ou" (an office code column).
  if (mapping.docketStatus) {
    mapping.deliveryStatus = mapping.docketStatus;
  }

  const missing = REQUIRED_FIELDS.filter((field) => !mapping[field]);
  return { mapping, missing };
}
