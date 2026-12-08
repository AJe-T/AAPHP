// Run with: npm test  (Node's built-in runner; Node ≥ 22.18 runs .ts directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import type { SheetRow } from '@/modules/vendor-mailer/types/booking';
import { toIsoDate } from './dates.ts';
import { autoDetect } from './autoDetect.ts';
import { normalize } from './normalize.ts';
import { countBookings, matchesFilter } from './counts.ts';
import { checkFile, parseExcel } from './parseExcel.ts';

const row = (rowNumber: number, values: SheetRow['values']): SheetRow => ({ rowNumber, values });

test('toIsoDate handles Date, Excel serial, text and rejects non-dates', () => {
  assert.equal(toIsoDate(new Date(2026, 10, 5)), '2026-11-05');
  assert.equal(toIsoDate(46_331), '2026-11-05');
  assert.equal(toIsoDate('2026-11-05'), '2026-11-05');
  assert.equal(toIsoDate('05/11/2026'), '2026-11-05'); // day-first
  assert.equal(toIsoDate('5-Nov-26'), '2026-11-05');
  assert.equal(toIsoDate('31/02/2026'), null);
  assert.equal(toIsoDate('TBD'), null);
  assert.equal(toIsoDate(560_001), null); // pincode, not a date
});

test('autoDetect maps typical headers without reusing a column', () => {
  const { mapping, missing } = autoDetect([
    'Booking No', 'Booking Date', 'Vendor Name', 'Vendor Email',
    'Origin', 'Destination', 'Pickup Date', 'Delivery Status', 'Delivery Address',
  ]);
  assert.deepEqual(mapping, {
    bookingId: 'Booking No', bookingDate: 'Booking Date', vendorName: 'Vendor Name',
    vendorEmail: 'Vendor Email', origin: 'Origin', destination: 'Destination',
    pickupDate: 'Pickup Date', deliveryStatus: 'Delivery Status',
  });
  assert.deepEqual(missing, []);
  assert.deepEqual(autoDetect(['Foo']).missing, ['bookingId', 'vendorName', 'deliveryStatus']);
});

test('normalize applies TRD status rules', () => {
  const mapping = { bookingId: 'ID', vendorName: 'V', deliveryStatus: 'D', pickupDate: 'P' };
  const [a, b, c, d, e] = normalize(
    [
      row(2, { ID: 'B1', V: 'x', D: ' DELIVERED ', P: '2026-11-01' }),
      row(3, { ID: 'B2', V: 'x', D: 'Not delivered', P: '' }),
      row(4, { ID: 'B3', V: 'x', D: '', P: 'TBD' }),
      row(5, { ID: 'B4', V: 'x', D: 'in transit', P: 46_331 }),
      row(6, { ID: 'B5', V: 'x', D: 'pod received', P: '   ' }),
    ],
    mapping,
  );
  assert.deepEqual([a.deliveryStatus, a.pickupStatus, a.pickupDate], ['delivered', 'scheduled', '2026-11-01']);
  assert.deepEqual([b.deliveryStatus, b.pickupStatus], ['undelivered', 'not_scheduled']);
  assert.deepEqual([c.deliveryStatus, c.pickupStatus], ['unknown', 'unknown']);
  assert.deepEqual([d.deliveryStatus, d.pickupDate], ['undelivered', '2026-11-05']);
  assert.deepEqual([e.deliveryStatus, e.pickupStatus, e.rowIndex], ['delivered', 'not_scheduled', 6]);

  const byStatus = normalize(
    [row(2, { S: 'Assigned' }), row(3, { S: 'pending' }), row(4, { S: '' })],
    { pickupStatus: 'S' },
  );
  assert.deepEqual(byStatus.map((x) => x.pickupStatus), ['scheduled', 'not_scheduled', 'unknown']);
});

test('counts always match the filtered rows', () => {
  const bookings = normalize(
    [
      row(2, { D: 'delivered', P: '2026-11-01' }),
      row(3, { D: 'pending', P: '' }),
      row(4, { D: 'pending', P: '2026-11-01' }),
      row(5, { D: '', P: '' }),
    ],
    { deliveryStatus: 'D', pickupDate: 'P' },
  );
  const c = countBookings(bookings);
  const n = (f: Parameters<typeof matchesFilter>[1]) => bookings.filter((b) => matchesFilter(b, f)).length;
  assert.equal(c.delivered, n('delivered'));
  assert.equal(c.undelivered, n('undelivered'));
  assert.equal(c.pickupScheduled, n('pickup_scheduled'));
  assert.equal(c.pickupNotScheduled, n('pickup_not_scheduled'));
  assert.equal(c.needsAction, n('both'));
  assert.equal(c.total, n('all'));
  assert.deepEqual([c.delivered, c.undelivered, c.deliveryUnknown, c.needsAction], [1, 2, 1, 3]);
});

test('parseExcel reads sheets, skips blank rows/sheets and reports bad files', () => {
  const wb = XLSX.utils.book_new();
  const data = XLSX.utils.aoa_to_sheet([['Booking ID ', 'Pickup Date'], ['B1', new Date(2026, 10, 5)], ['', ''], ['B2', '']], { cellDates: true });
  XLSX.utils.book_append_sheet(wb, data, 'Bookings');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([]), 'Empty');
  const bytes: ArrayBuffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });

  const result = parseExcel('x.xlsx', bytes);
  assert.ok(result.ok);
  assert.deepEqual(result.data.sheetNames, ['Bookings']);
  assert.deepEqual(result.data.rowsBySheet.Bookings, [
    { rowNumber: 2, values: { 'Booking ID': 'B1', 'Pickup Date': '2026-11-05' } },
    { rowNumber: 4, values: { 'Booking ID': 'B2', 'Pickup Date': '' } },
  ]);

  const csv = new TextEncoder().encode('ID,Pickup\nB1,05/11/2026\n');
  const csvResult = parseExcel('x.csv', csv.buffer as ArrayBuffer);
  assert.ok(csvResult.ok);
  assert.equal(csvResult.data.rowsBySheet.Sheet1[0].values.Pickup, '05/11/2026'); // kept as typed

  assert.equal(checkFile('a.pdf', 10).ok, false);
  assert.equal(checkFile('a.xlsx', 0).ok, false);
  assert.equal(parseExcel('a.xlsx', new TextEncoder().encode('\u0000garbage').buffer as ArrayBuffer).ok, false);
});

test('insights: breakdowns, vendors, timeline, data quality', async () => {
  const { columnBreakdowns, vendorSummary, bookingsTimeline, dataQuality } = await import('./insights.ts');
  const rows = [
    row(2, { ID: 'A', Type: 'International', Note: 'x1', Date: '2026-10-01', V: 'Swift', D: 'pending', E: 'a@x.com' }),
    row(3, { ID: 'A', Type: 'domestic', Note: 'x2', Date: '2026-10-01', V: 'Swift', D: 'delivered', E: '' }),
    row(4, { ID: 'B', Type: 'Domestic', Note: 'x3', Date: '2026-10-02', V: 'Metro', D: 'delivered', E: 'b@x.com' }),
    row(5, { ID: 'C', Type: '', Note: 'x4', Date: '2026-10-02', V: '', D: '', E: '' }),
  ];
  const breakdowns = columnBreakdowns(rows, ['ID', 'Type', 'Note', 'Date'], new Set(['ID']));
  assert.deepEqual(breakdowns.map((b) => b.column), ['Type', 'Note']); // Date column skipped (all dates)
  assert.deepEqual(breakdowns[0], {
    column: 'Type', blank: 1, items: [{ label: 'domestic', count: 2 }, { label: 'International', count: 1 }],
  });
  const many = Array.from({ length: 13 }, (_, i) => row(i + 2, { N: `v${i}` }));
  assert.deepEqual(columnBreakdowns(many, ['N'], new Set()), []); // too many distinct values

  const bookings = normalize(rows, { bookingId: 'ID', vendorName: 'V', deliveryStatus: 'D', vendorEmail: 'E', bookingDate: 'Date' });
  const vendors = vendorSummary(bookings);
  assert.deepEqual(vendors.map((v) => [v.vendor, v.total, v.undelivered, v.missingEmail]), [
    ['Swift', 2, 1, 1], ['Metro', 1, 0, 0], ['(no vendor)', 1, 0, 1],
  ]);
  assert.deepEqual(bookingsTimeline(bookings), {
    granularity: 'day', points: [{ label: '2026-10-01', count: 2 }, { label: '2026-10-02', count: 2 }],
  });
  assert.deepEqual(dataQuality(bookings), { missingEmail: 2, duplicateIdRows: 2, missingId: 0 });
});
