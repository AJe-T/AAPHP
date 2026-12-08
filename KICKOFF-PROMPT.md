# Claude Code kickoff prompts

## How to use

1. Create an empty folder, e.g. `C:\Projects\vendor-mailer`.
2. Unzip this pack into it, so `CLAUDE.md` and `docs/` sit at the root.
3. Open a terminal in that folder and run `claude`.
4. Paste **Prompt 1**. When Phase 1 is done and tested, paste **Prompt 2**.

---

## Prompt 1 — Phase 1

```
Read CLAUDE.md and every file in docs/ before writing any code.

Build Phase 1 of the Vendor Follow-up Mailer exactly as described in docs/PRD.md and docs/Implementation.md:

1. Scaffold a Next.js App Router + TypeScript + Tailwind project in this folder (keep CLAUDE.md and docs/), install the Phase 0 packages and the shadcn components listed in Implementation.md.
2. Create types/booking.ts from docs/TRD.md.
3. Build lib/parseExcel.ts, lib/autoDetect.ts, lib/normalize.ts and lib/counts.ts using the parsing and status rules in TRD.md (pickup: date present = scheduled, blank = not scheduled; delivery: matched values = delivered, other non-empty = undelivered, blank = unknown).
4. Build the single-tab dashboard in app/page.tsx: UploadZone (drag and drop, .xlsx/.xls/.csv), SheetPicker, five clickable SummaryCards (Total, Delivered, Undelivered, Pickup scheduled, Pickup not scheduled), StatusFilters chips, and a SheetTable with TanStack Table (all original columns + Pickup and Delivery badge columns, sorting, global search, 50 rows/page, sticky header).
5. Follow docs/Design-system.md for colors and badges, and docs/Code-style.md for conventions.
6. Create fixtures/sample-bookings.xlsx (or a small script that generates it) covering the cases listed at the end of Implementation.md.
7. Do NOT build anything from Phase 2 (no email, no API routes).

When done: run npm run lint and npm run build, fix any errors, tick the Phase 1 boxes in docs/Implementation.md, and give me the exact commands to run it on Windows plus a short list of what to test manually.
```

---

## Prompt 2 — Phase 2 (only after Phase 1 works)

```
Phase 1 is done and tested. Now build Phase 2 from docs/PRD.md, docs/TRD.md and docs/Implementation.md:

- Column mapping + value mapping dialog, saved in localStorage, opening automatically when auto-detect is unsure.
- Row selection, "select all filtered", rows without a vendor email disabled.
- Two templates (Undelivered, Pickup not scheduled) with the placeholders and defaults in TRD.md; template editor; preview of every email.
- Confirm dialog, then a sequential send queue calling POST /api/send once per booking with SEND_DELAY_MS between calls; progress, pause, retry failed.
- lib/mailer.ts (server-only, Nodemailer), app/api/send/route.ts and app/api/send/verify/route.ts with Zod validation and one recipient per request.
- Sent log in localStorage with the 24h duplicate guard, shown in a drawer.
- .env.example with the variables in TRD.md.
- Follow every rule in docs/Security.md.

Run lint and build, tick the Phase 2 boxes, and tell me how to set up .env.local and send a test email to myself first.
```
