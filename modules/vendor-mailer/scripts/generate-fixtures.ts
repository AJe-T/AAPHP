// Generates fake test sheets in fixtures/. Run: npm run fixtures
// All names and emails are invented (example.com) — never commit real booking data.
import { mkdirSync, writeFileSync } from 'node:fs';
import * as XLSX from 'xlsx';

type Cell = string | number | Date;

const HEADERS = [
  'Booking No', 'Booking Date', 'Vendor Name', 'Vendor Email', 'Origin',
  'Destination', 'Shipment Type', 'Booking Status', 'Pickup Date', 'Delivery Status', 'Remarks',
];
const VENDORS = ['Swift Movers', 'Deccan Logistics', 'Northline Carriers', 'Coastal Freight', 'Metro Express'];
const CITIES = ['Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi', 'Kolkata'];
const email = (vendor: string) => `${vendor.toLowerCase().replace(/\s+/g, '.')}@example.com`;
const day = (d: number) => new Date(2026, 9, d); // October 2026, local time

// [bookingNo, vendorIndex, pickup, deliveryStatus, hasEmail, remark]
const CASES: [string, number, Cell, string, boolean, string][] = [
  ['BK-1001', 0, day(2), 'Delivered', true, 'delivered'],
  ['BK-1002', 1, day(3), 'DELIVERED', true, 'upper-case delivered'],
  ['BK-1003', 2, day(3), ' delivered ', true, 'padded delivered'],
  ['BK-1004', 3, day(4), 'POD Received', true, 'delivered synonym'],
  ['BK-1005', 4, day(4), 'dlvd', true, 'delivered abbreviation'],
  ['BK-1006', 0, day(5), 'In Transit', true, 'undelivered'],
  ['BK-1007', 1, day(5), 'Out for delivery', true, 'undelivered'],
  ['BK-1008', 2, '', 'Pending', true, 'undelivered + pickup blank'],
  ['BK-1009', 3, '', 'Not Delivered', true, '"Not Delivered" must NOT count as delivered'],
  ['BK-1010', 4, day(6), 'RTO', true, 'undelivered (return)'],
  ['BK-1011', 0, day(6), '', true, 'blank delivery status → unknown'],
  ['BK-1012', 1, '', '', true, 'blank status + blank pickup'],
  ['BK-1013', 2, 'TBD', 'Pending', true, 'pickup text "TBD" → unknown'],
  ['BK-1014', 3, '07/10/2026', 'Pending', true, 'pickup as day-first text'],
  ['BK-1015', 4, '', 'Booked', true, 'pickup not scheduled'],
  ['BK-1016', 0, '', 'Booked', false, 'missing vendor email'],
  ['BK-1017', 1, day(8), 'In Transit', false, 'missing vendor email'],
  ['BK-1018', 2, day(8), 'Delivered', false, 'missing email, delivered'],
  ['BK-1019', 3, '', 'Pending', true, 'duplicate ID (1st)'],
  ['BK-1019', 3, '', 'Pending', true, 'duplicate ID (2nd)'],
  ['BK-1020', 4, day(9), 'Delivered', true, 'duplicate ID (1st)'],
  ['BK-1020', 4, day(9), 'In Transit', true, 'duplicate ID (2nd), different status'],
  ['BK-1021', 0, day(10), 'delivered', true, 'lower-case delivered'],
  ['BK-1022', 1, day(10), 'Delayed', true, 'undelivered'],
  ['BK-1023', 2, '', 'Booked', true, 'pickup not scheduled'],
  ['BK-1024', 3, day(11), 'Delivered', true, 'delivered'],
  ['BK-1025', 4, day(11), 'In Transit', true, 'undelivered'],
  ['BK-1026', 0, '', 'Booked', true, 'pickup not scheduled'],
  ['BK-1027', 1, day(12), 'Delivered', true, 'delivered'],
  ['BK-1028', 2, day(12), 'Hold at hub', true, 'undelivered'],
];

function sampleRows(): Cell[][] {
  return CASES.map(([id, v, pickup, status, hasEmail, remark], i) => [
    id, day(1 + (i % 10)), VENDORS[v], hasEmail ? email(VENDORS[v]) : '', CITIES[i % CITIES.length],
    CITIES[(i + 3) % CITIES.length], i % 4 === 0 ? 'International' : 'Domestic',
    i % 6 === 5 ? 'Not booked' : 'Booked', pickup, status, remark,
  ]);
}

/** Random rows for the 5,000-row performance check. */
function largeRows(count: number): Cell[][] {
  const rand = (n: number) => Math.floor(Math.random() * n);
  const statuses = ['Delivered', 'In Transit', 'Pending', 'Booked', 'delivered', ''];
  return Array.from({ length: count }, (_, i) => {
    const vendor = VENDORS[rand(VENDORS.length)];
    return [
      `BK-${200_000 + i}`, day(1 + rand(28)), vendor, rand(20) === 0 ? '' : email(vendor),
      CITIES[rand(CITIES.length)], CITIES[rand(CITIES.length)],
      rand(5) === 0 ? 'International' : 'Domestic', rand(8) === 0 ? 'Not booked' : 'Booked',
      rand(4) === 0 ? '' : day(1 + rand(28)),
      statuses[rand(statuses.length)], '',
    ];
  });
}

function writeWorkbook(path: string, sheets: Record<string, Cell[][]>) {
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(sheets)) {
    const sheet = XLSX.utils.aoa_to_sheet([HEADERS, ...rows], { cellDates: true, dateNF: 'dd-mmm-yyyy' });
    XLSX.utils.book_append_sheet(wb, sheet, name);
  }
  writeFileSync(path, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
  console.log(`wrote ${path}`);
}

mkdirSync('modules/vendor-mailer/fixtures', { recursive: true });
writeWorkbook('modules/vendor-mailer/fixtures/sample-bookings.xlsx', {
  Bookings: sampleRows(),
  'Second sheet': sampleRows().slice(0, 5), // exercises the sheet picker
});
writeWorkbook('modules/vendor-mailer/fixtures/large-5000.xlsx', { Bookings: largeRows(5000) });
writeWorkbook('modules/vendor-mailer/fixtures/header-only.xlsx', { Empty: [] }); // "no data" error case
