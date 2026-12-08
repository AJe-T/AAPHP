# Implementation Plan

Build one phase at a time. Tick boxes as you go.

## Phase 0 — Setup

```powershell
npx create-next-app@latest vendor-mailer --ts --tailwind --app --eslint --src-dir=false --import-alias "@/*"
cd vendor-mailer
npm install xlsx @tanstack/react-table zod clsx sonner
npx shadcn@latest init
npx shadcn@latest add button card badge input select checkbox dialog sheet table progress tooltip dropdown-menu
```

- [x] Copy `docs/` and `CLAUDE.md` into the project root
- [ ] `git init`, first commit
- [ ] Push to GitHub (personal account), connect to Vercel

## Phase 1 — Dashboard, upload, sheet view

- [x] `types/booking.ts` — types from TRD
- [x] `lib/parseExcel.ts` — file → `{ sheetNames, rowsBySheet }`
- [x] `lib/autoDetect.ts` — guess `ColumnMapping` from headers
- [x] `lib/normalize.ts` — raw rows + mapping → `Booking[]`
- [x] `lib/counts.ts` — totals per status
- [x] `hooks/useBookings.ts` — state + derived data
- [x] `components/UploadZone.tsx`
- [x] `components/SheetPicker.tsx`
- [x] `components/SummaryCards.tsx` (clickable)
- [x] `components/StatusFilters.tsx`
- [x] `components/SheetTable.tsx` (TanStack: sort, global search, pagination)
- [x] `components/StatusBadge.tsx`
- [x] `app/vendor-mailer/page.tsx` — wire it together (`/` redirects here; see Architecture.md)
- [x] Test with a real sheet + a 5,000-row generated sheet — 5,000-row ✓ (≈0.5 s); real `BookingReport_11-11-2026 (4).xlsx` ✓ (2,101 rows, 261 actionable)
- [x] Check all Phase 1 acceptance criteria in PRD.md

### Phase 1.5 — Avaan System shell + module dashboard (added on request)

- [x] App shell: sidebar + top bar, module registry (`modules/registry.ts`), home launcher
- [x] Module code moved to `modules/vendor-mailer/` (paths below are relative to it)
- [x] Premium theme (Design-system.md)
- [x] Overview tab: follow-up summary, status split, bookings over time, vendors, auto breakdowns per sheet column (`lib/insights.ts`)

### Phase 1.6 — Delay follow-up, copy-to-send (added on request)

Manual send only: the app generates mails, the user copies them into their own mail client. No SMTP.

- [x] Actionable filter: Docket Status ∈ 5 target values (case-insensitive) + Actual Pickup Date + Partner Docket No (`lib/normalize.ts`)
- [x] EDD delay buckets today / 24h / 48h / 72h / 72+ (`lib/delays.ts`), bucket cards, partner × bucket heatmap
- [x] Avaan auto-detect: delivery status from Docket Status; vendor email never taken from Customer Email
- [x] Templates per docket status and per delay bucket, editable, saved in localStorage (`lib/emailTemplates.ts`, `TemplateEditor.tsx`)
- [x] Vendor Mailer tab: one mail per partner × status (or × bucket), late dockets only, Copy Email / Copy Subject / Open Mail
- [x] Chat tab (pattern-based Q&A over the loaded sheet)
- [x] Tests: `lib/followup.test.ts`

## Phase 2 — Email

- [ ] `components/mapping/ColumnMapper.tsx` + value mapping; persist via `lib/storage.ts`
- [ ] Row selection in `SheetTable`
- [ ] `lib/templates.ts` — render placeholders, list unknown ones
- [ ] `components/email/TemplateEditor.tsx`
- [ ] `components/email/EmailPreview.tsx`
- [ ] `lib/mailer.ts` (server only) + `app/api/send/route.ts` + `verify/route.ts`
- [ ] `.env.local` from `.env.example`; test with your own address first
- [ ] `components/email/SendQueue.tsx` — sequential, delay, pause, retry
- [ ] `lib/sendLog.ts` — append, query, 24h duplicate check
- [ ] Sent log drawer
- [ ] Check all Phase 2 acceptance criteria

## Phase 3 — Later

- [ ] SQLite (better-sqlite3) for uploads + send history (note: needs a Node host, not Vercel serverless, or switch to Turso/Neon)
- [ ] Export filtered rows / sent log to Excel
- [ ] Re-check reminders
- [ ] Vendor directory

## Test data

Create `fixtures/sample-bookings.xlsx` with ~30 rows covering:
delivered, undelivered, blank status, pickup date present, pickup date blank, missing vendor email, duplicate booking IDs, odd casing ("DELIVERED", " delivered ").
