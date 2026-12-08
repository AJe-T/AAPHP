# PRD — Vendor Follow-up Mailer

## 1. Problem

Booking data arrives as Excel sheets. Today, someone checks each row by hand to find:

- bookings that are **not delivered**, and
- bookings whose **pickup is not scheduled**,

then writes an email to each vendor one by one. It's slow, repetitive and easy to get wrong (missed rows, wrong vendor, duplicate emails).

## 2. Goal

Upload an Excel sheet → the app sorts every booking by status → preview → send **one email per booking** to the right vendor → keep a log of what was sent.

## 3. Users

| User | Need |
|---|---|
| Ops / frontend dev (primary, single user) | Finish the daily vendor follow-up in minutes instead of hours |

Personal productivity tool. No multi-user auth or roles in v1.

## 4. Success metrics

- Daily follow-up time drops from manual (hours) to under 10 minutes.
- Zero emails sent to the wrong vendor.
- Zero duplicate emails for the same booking + type within 24 hours.

## 5. Scope

### Phase 1 — One-tab template (build first)

- Dashboard header with summary cards: **Total**, **Delivered**, **Undelivered**, **Pickup scheduled**, **Pickup not scheduled**.
- Excel upload (`.xlsx`, `.xls`, `.csv`) via drag-and-drop or file picker.
- Sheet selector if the workbook has more than one sheet.
- Full sheet view: every row, sortable, searchable, paginated.
- Status filter chips: All / Undelivered / Pickup not scheduled / Both.
- Clicking a summary card applies the matching filter.
- Runs fully client-side. No email, no database.

### Phase 2 — Email automation

- Column mapping screen (Booking ID, Vendor name, Vendor email, Pickup status/date, Delivery status, etc.), saved to localStorage.
- Value mapping: which raw values mean "delivered" / "pickup scheduled".
- Two email templates: **Undelivered** and **Pickup not scheduled**, with placeholders.
- Select rows → preview every generated email → confirm → send.
- One email per booking via SMTP (server route).
- Send queue with progress, per-row success / failure, retry failed.
- Sent log (localStorage in Phase 2).
- Duplicate guard: warn if the same booking + type was sent in the last 24h.
- Rows missing a vendor email are flagged and skipped.

### Phase 3 — Nice to have

- SQLite history of uploads and sends.
- Export filtered list / sent log to Excel.
- Re-check reminders (e.g. "these 12 bookings were emailed 2 days ago and are still undelivered").
- Vendor directory (name → email) for sheets without an email column.

### Out of scope

Company login and roles, vendor portal, reading replies, WhatsApp / SMS, editing the source Excel.

## 6. User stories

| # | As a user I want to… | So that… |
|---|---|---|
| 1 | upload the day's booking sheet | I don't open it in Excel at all |
| 2 | see counts of undelivered and pickup-not-scheduled at a glance | I know the size of today's work |
| 3 | filter to only problem bookings | I can review them quickly |
| 4 | map my sheet's columns once | the app works with whatever format I get |
| 5 | preview each email before it goes | I don't send anything wrong |
| 6 | send one email per booking | vendors can reply per booking |
| 7 | see what was sent and what failed | I can retry and keep a record |
| 8 | be warned about duplicates | vendors don't get spammed |

## 7. Acceptance criteria

### Phase 1
- A 5,000-row sheet parses and renders in under 3 seconds on a normal laptop.
- Summary card counts always match the table when that filter is applied.
- Search matches text in any column.
- Wrong file type or empty sheet shows a clear error, never a blank screen.
- Unknown status values are counted as `unknown`, not silently dropped.

### Phase 2
- No email is sent without a preview and an explicit confirm click.
- Each selected booking produces exactly one email.
- Rows without a valid email are listed and skipped, not sent.
- Duplicate warning appears for repeats within 24h.
- SMTP credentials never reach the browser.
- A failed send doesn't stop the queue; failures can be retried.

## 8. Risks

| Risk | Mitigation |
|---|---|
| Column names change between sheets | Column mapping step, auto-detect by keywords |
| Mass mail flagged as spam / SMTP rate limits | Send one at a time with a delay (`SEND_DELAY_MS`) |
| Wrong vendor email in source data | Preview step shows recipient clearly |
| Accidental double send | Duplicate guard + sent log |
| Using work email credentials in a personal tool | Check with manager/IT before connecting the company mailbox |
