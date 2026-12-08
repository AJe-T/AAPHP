# CLAUDE.md — Vendor Follow-up Mailer

Personal web tool. Upload a booking Excel sheet, flag **undelivered** and **pickup-not-scheduled** bookings, and email vendors **one email per booking**.

**Avaan System** is the application; this Vendor Follow-up Mailer is one module of it (sidebar entry, route `/vendor-mailer`, code in `modules/vendor-mailer/`). Other modules will be added later with their own dashboards — see docs/Architecture.md.

Commands: `npm run dev` · `npm test` (lib unit tests) · `npm run lint` · `npm run build` · `npm run fixtures` (regenerate test sheets).

## Read first
- docs/PRD.md — what to build, phases, acceptance criteria
- docs/TRD.md — stack, data model, parsing and status rules, email API
- docs/Architecture.md — folder structure, client/server split, state
- docs/App-flow.md — screens and flow
- docs/Design-system.md — colors, badges, components
- docs/Implementation.md — step-by-step checklist
- docs/Code-style.md — conventions
- docs/Security.md — secrets and send safeguards

## Stack
Next.js (App Router) · TypeScript strict · Tailwind · shadcn/ui · SheetJS (`xlsx`) · TanStack Table · Zod · Nodemailer (server only).

## Rules
1. Build one phase at a time. **Only Phase 1 until told otherwise.**
2. Excel parsing and normalising happen in the browser; logic goes in `lib/`.
3. Never expose SMTP credentials to the client. No `NEXT_PUBLIC_` secrets.
4. Never send email without a preview and an explicit confirm.
5. One email per booking. Never combine bookings in one email. One recipient per `/api/send` call.
6. Unknown status values become `unknown`, never dropped.
7. Dev machine is Windows: use cross-platform npm scripts, PowerShell-friendly commands.
8. After each checklist item in Implementation.md: run `npm run lint` and `npm run build`, then tick the box.
9. Ask before adding new dependencies beyond the stack above.
