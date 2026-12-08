// Actionable filter, delay buckets and email grouping — the core of the follow-up flow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { SheetRow } from '@/modules/vendor-mailer/types/booking';
import { autoDetect } from './autoDetect.ts';
import { computeDelayBucket } from './delays.ts';
import { normalize } from './normalize.ts';
import { generateAllEmails } from './emailTemplates.ts';
import { DEFAULT_TEMPLATES } from './templateDefaults.ts';

const REF = new Date(2026, 10, 12, 15, 30); // 12 Nov 2026, mid-afternoon

test('computeDelayBucket: EDD vs today, by calendar day', () => {
  const bucketOf = (edd: string) => computeDelayBucket(edd, REF)?.bucket;
  assert.equal(bucketOf('2026-11-15'), 'today'); // future → on-time
  assert.equal(bucketOf('2026-11-12'), 'today'); // due today
  assert.equal(bucketOf('2026-11-11'), '24h');
  assert.equal(bucketOf('2026-11-10'), '48h');
  assert.equal(bucketOf('2026-11-09'), '72h');
  assert.equal(bucketOf('2026-11-08'), '72+');
  assert.equal(computeDelayBucket('2026-11-10', REF)?.delayHours, 48);
  assert.equal(computeDelayBucket(undefined, REF), null);
  assert.equal(computeDelayBucket('TBD', REF), null);
});

const HEADERS = [
  'Docket No', 'Customer Email', 'Delivery Ou', 'Docket Status', 'Actual Pickup Date',
  'Partner Name', 'Partner Docket No', 'Estimated Delivery Date', 'Rescheduled Pickup Date',
];

test('autoDetect on Avaan headers: status from Docket Status, no customer email as vendor email', () => {
  const { mapping, missing } = autoDetect(HEADERS);
  assert.equal(mapping.bookingId, 'Docket No');
  assert.equal(mapping.deliveryStatus, 'Docket Status');
  assert.equal(mapping.vendorEmail, undefined);
  assert.equal(mapping.pickupStatus, undefined);
  assert.equal(mapping.vendorName, 'Partner Name');
  assert.deepEqual(missing, []);
});

const avaanRow = (n: number, status: string, pickup: string, awb: string, edd: string, partner = 'Gati'): SheetRow => ({
  rowNumber: n,
  values: {
    'Docket No': String(1000 + n), 'Docket Status': status, 'Actual Pickup Date': pickup,
    'Partner Name': partner, 'Partner Docket No': awb, 'Estimated Delivery Date': edd,
  },
});

test('actionable = target status (any case) + pickup date + partner docket no', () => {
  const { mapping } = autoDetect(HEADERS);
  const rows = [
    avaanRow(1, 'In Transit', '2026-11-01', 'A1', '2026-11-05'),
    avaanRow(2, '  out for  DELIVERY ', '2026-11-01', 'A2', '2026-11-05'), // messy casing still counts
    avaanRow(3, 'Delivered', '2026-11-01', 'A3', '2026-11-05'), // wrong status
    avaanRow(4, 'In Transit', '', 'A4', '2026-11-05'), // no pickup
    avaanRow(5, 'Undelivered', '2026-11-01', '', '2026-11-05'), // no partner docket
  ];
  const b = normalize(rows, mapping);
  assert.deepEqual(b.map((x) => x.isActionable), [true, true, false, false, false]);
  assert.equal(b[1].docketStatus, 'Out for Delivery'); // canonicalised for template lookup
  assert.equal(b[2].deliveryStatus, 'delivered');
});

test('emails: only late dockets, one per partner × group, worst delay first', () => {
  const { mapping } = autoDetect(HEADERS);
  const rows = [
    avaanRow(1, 'In Transit', '2026-11-01', 'A1', '2026-11-11'),
    avaanRow(2, 'In Transit', '2026-11-01', 'A2', '2026-11-01'),
    avaanRow(3, 'In Transit', '2026-11-01', 'A3', '2099-01-01'), // on-time → not emailed
    avaanRow(4, 'Undelivered', '2026-11-01', 'A4', '2026-11-11', 'Ekart'),
  ];
  const bookings = normalize(rows, mapping);
  // normalize uses the real clock; just make sure the bucket of every past EDD is not 'today'
  assert.equal(bookings[2].delayBucket, 'today');

  const byStatus = generateAllEmails(DEFAULT_TEMPLATES, bookings, 'status');
  assert.equal(byStatus.length, 2);
  const gati = byStatus.find((e) => e.partnerName === 'Gati')!;
  assert.equal(gati.docketCount, 2);
  assert.deepEqual(gati.bookings.map((x) => x.bookingId), ['1002', '1001']); // oldest EDD first
  assert.match(gati.body, /Dear Gati Team/);
  assert.doesNotMatch(gati.body + gati.subject, /\{\{/); // no unfilled placeholders

  const byBucket = generateAllEmails(DEFAULT_TEMPLATES, bookings, 'bucket');
  assert.equal(byBucket.reduce((n, e) => n + e.docketCount, 0), 3);
});
