# TRD — Vendor Follow-up Mailer

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14+ (App Router) + TypeScript | Client UI + server route for SMTP in one project, deploys on Vercel |
| Styling | Tailwind CSS + shadcn/ui | Fast, consistent UI |
| Excel parsing | SheetJS (`xlsx`) | Reads xlsx / xls / csv in the browser |
| Table | TanStack Table v8 | Sorting, filtering, pagination for thousands of rows |
| Validation | Zod | Validate mapped rows and API payloads |
| Email (Phase 2) | Nodemailer (SMTP) | Works with Gmail / Outlook / company SMTP |
| Storage | localStorage (Phase 2), SQLite via better-sqlite3 (Phase 3) | No DB needed early |

## 2. Data model

```ts
export type PickupStatus = 'scheduled' | 'not_scheduled' | 'unknown';
export type DeliveryStatus = 'delivered' | 'undelivered' | 'unknown';

export type Booking = {
  rowIndex: number;            // original row number in the sheet
  bookingId: string;
  bookingDate?: string;
  vendorName: string;
  vendorEmail?: string;
  origin?: string;
  destination?: string;
  pickupDate?: string;
  pickupStatus: PickupStatus;
  deliveryStatus: DeliveryStatus;
  raw: Record<string, unknown>; // untouched original row
};

export type ColumnMapping = {
  bookingId: string;
  vendorName: string;
  vendorEmail?: string;
  bookingDate?: string;
  origin?: string;
  destination?: string;
  pickupStatus?: string;   // column with a status text
  pickupDate?: string;     // OR a column with a pickup date
  deliveryStatus: string;
};

export type ValueMapping = {
  deliveredValues: string[];        // e.g. ["delivered", "dlvd", "pod received"]
  pickupScheduledValues: string[];  // e.g. ["scheduled", "yes", "assigned"]
};

export type EmailType = 'undelivered' | 'pickup_not_scheduled';

export type SendLog = {
  id: string;
  bookingId: string;
  vendorEmail: string;
  type: EmailType;
  sentAt: string;            // ISO
  status: 'sent' | 'failed';
  error?: string;
};
```

## 3. Parsing rules

1. Read the file with `XLSX.read(arrayBuffer, { type: 'array', cellDates: true })`.
2. If more than one sheet, let the user pick; default to the first.
3. `sheet_to_json(ws, { defval: '' })` so empty cells keep their keys.
4. Trim header names; ignore fully empty rows.
5. Dates: convert JS `Date` or Excel serial numbers to `YYYY-MM-DD`.

### Status normalisation (`lib/normalize.ts`)

- Compare lowercased, trimmed values.
- **Delivery:** value in `deliveredValues` → `delivered`; non-empty other value → `undelivered`; empty → `unknown`.
- **Pickup:**
  - If a pickup **date** column is mapped: a valid date → `scheduled`; empty → `not_scheduled`.
  - Else if a pickup **status** column is mapped: value in `pickupScheduledValues` → `scheduled`; non-empty other → `not_scheduled`; empty → `unknown`.
- Phase 1 auto-detect: a column whose header contains `deliver` → delivery status; `pickup` → pickup status/date; `vendor` + `mail` → vendor email; `booking` / `awb` / `docket` → booking ID.

## 4. Email sending (Phase 2)

- Route: `POST /api/send` (Node runtime, not Edge).
- Body (Zod-validated): `{ to, subject, html, text, bookingId, type }` — **one email per request**.
- Client sends the queue **sequentially** with `SEND_DELAY_MS` between calls; shows progress.
- Server uses one Nodemailer transporter (created once per module).
- Response: `{ ok: true, messageId }` or `{ ok: false, error }`.
- `POST /api/send/verify` → `transporter.verify()` to test SMTP settings.

### Templates (`lib/templates.ts`)

Placeholders: `{{bookingId}}`, `{{vendorName}}`, `{{bookingDate}}`, `{{origin}}`, `{{destination}}`, `{{pickupDate}}`, `{{today}}`.
Unknown placeholders render as empty and show a warning in preview.

Default **Undelivered** template:

> Subject: Delivery pending — Booking {{bookingId}}
>
> Dear {{vendorName}},
> Booking **{{bookingId}}** ({{origin}} → {{destination}}, booked {{bookingDate}}) is still showing as not delivered. Please share the current status and expected delivery date.
> Regards, Operations

Default **Pickup not scheduled** template:

> Subject: Pickup not scheduled — Booking {{bookingId}}
>
> Dear {{vendorName}},
> Pickup for booking **{{bookingId}}** (booked {{bookingDate}}) has not been scheduled yet. Please schedule it and confirm the pickup date.
> Regards, Operations

## 5. Environment variables

```
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM="Operations <ops@example.com>"
MAIL_CC=
SEND_DELAY_MS=1500
```

## 6. Performance

- Parse in the browser; for files > 10 MB, parse in a Web Worker.
- Memoise normalised rows and counts (`useMemo`) keyed on file + mapping.
- Table pagination: 50 rows per page by default.

## 7. Browser support

Latest Chrome and Edge on Windows. Desktop / laptop first.
