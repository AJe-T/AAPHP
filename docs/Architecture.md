# Architecture

## Overview

```
 Excel file ──► parseExcel (browser) ──► raw rows
                                            │
                     ColumnMapping + ValueMapping (localStorage)
                                            │
                                            ▼
                                   normalize() ──► Booking[]
                                            │
             ┌──────────────────────────────┼─────────────────────┐
             ▼                              ▼                     ▼
       SummaryCards                    SheetTable           EmailComposer (P2)
                                                                  │
                                                     preview + confirm
                                                                  │
                                         sequential fetch POST /api/send
                                                                  │
                                                   Nodemailer ──► SMTP
                                                                  │
                                                         SendLog (localStorage / SQLite)
```

## Client / server split

| Runs in browser | Runs on server |
|---|---|
| File reading and parsing | SMTP send (`/api/send`) |
| Column / value mapping | SMTP verify (`/api/send/verify`) |
| Normalisation, counts, filtering | Phase 3: SQLite reads/writes |
| Email rendering and preview | |
| Send queue + sent log (Phase 2) | |

The Excel file **never leaves the browser** in Phase 1. In Phase 2 only the rendered email (to, subject, body) is posted to the server.

## Folder structure

**Avaan System** is the application; Vendor Follow-up is one module inside it. Each module owns a
folder under `modules/` and a route under `app/`, and is listed once in `modules/registry.ts`
(which feeds the sidebar and the home page). Shared shell and UI live outside `modules/`.

In the rest of these docs, module paths like `lib/normalize.ts` or `components/SheetTable.tsx`
mean `modules/vendor-mailer/lib/...` and `modules/vendor-mailer/components/...`.

```
avaan-system/
├─ app/                              # Next.js routes only (thin)
│  ├─ layout.tsx                     # app shell: sidebar + top bar, fonts, toaster
│  ├─ page.tsx                       # home: module launcher
│  ├─ globals.css                    # theme tokens (Design-system.md)
│  ├─ vendor-mailer/page.tsx         # route → VendorMailerDashboard
│  └─ api/vendor-mailer/send/...     # Phase 2 (server only)
├─ components/
│  ├─ AppShell.tsx                   # AppSidebar + AppTopbar (shared)
│  └─ ui/                            # shadcn components (shared)
├─ hooks/use-mobile.ts               # shared (used by the sidebar)
├─ lib/utils.ts                      # shared: cn(), FOCUS_RING
├─ modules/
│  ├─ registry.ts                    # list of modules (sidebar + home read it)
│  └─ vendor-mailer/
│     ├─ components/
│     │  ├─ VendorMailerDashboard.tsx   # module root: header, KPIs, tabs
│     │  ├─ ModuleHeader, SummaryCards, EmptyState, UploadZone
│     │  ├─ SheetPicker, StatusFilters, SheetTable, StatusBadge
│     │  ├─ overview/                   # Overview tab: dashboard panels + CSS charts
│     │  ├─ mapping/ColumnMapper.tsx    # Phase 2
│     │  └─ email/...                   # Phase 2
│     ├─ hooks/useBookings.ts         # state + all derived data (useMemo)
│     ├─ lib/                         # pure logic, no React — unit tested
│     │  ├─ parseExcel, autoDetect, normalize, counts, dates
│     │  ├─ insights.ts               # dashboard numbers: breakdowns, vendors, timeline
│     │  ├─ lib.test.ts               # npm test
│     │  └─ templates, mailer (server only), sendLog, storage   # Phase 2
│     ├─ types/booking.ts
│     ├─ fixtures/                    # fake test sheets
│     └─ scripts/generate-fixtures.ts # npm run fixtures
├─ docs/
├─ .env.example
├─ CLAUDE.md
└─ package.json
```

## State

One client store (React context or Zustand), shape:

```ts
{
  fileName: string | null;
  sheetNames: string[];
  activeSheet: string | null;
  rawRows: Record<string, unknown>[];
  mapping: ColumnMapping | null;
  valueMapping: ValueMapping;
  bookings: Booking[];          // derived
  filter: 'all' | 'undelivered' | 'pickup_not_scheduled' | 'both';
  search: string;
  selectedIds: Set<string>;     // Phase 2
}
```

`bookings` and counts are derived with `useMemo`, never stored twice.

## Key decisions

| Decision | Reason |
|---|---|
| Parse client-side | Fast, no upload, booking data stays on the machine |
| One email per API call | Simple retries, clear per-booking status, avoids long server requests timing out on Vercel |
| Sequential sending with delay | Stays under SMTP rate limits, less spam risk |
| localStorage before DB | Zero setup for a single-user tool; SQLite later if history matters |
