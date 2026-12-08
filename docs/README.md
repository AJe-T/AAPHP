# Vendor Follow-up Mailer

A personal web tool that reads booking Excel sheets, flags bookings that are **undelivered** or have **no pickup scheduled**, and sends **one email per booking** to the right vendor. It replaces checking each row by hand and writing each email manually.

## Quick start (Windows)

```powershell
npx create-next-app@latest vendor-mailer --ts --tailwind --app --eslint --src-dir=false --import-alias "@/*"
cd vendor-mailer
npm install xlsx @tanstack/react-table zod clsx
npx shadcn@latest init
npm run dev
```

Open http://localhost:3000

## Docs index

| File | What it covers |
|---|---|
| PRD.md | Problem, goals, scope by phase, user stories, acceptance criteria |
| TRD.md | Tech stack, data model, parsing rules, email sending, env vars |
| Architecture.md | Folder structure, client/server split, data flow, state |
| App-flow.md | Screens and step-by-step user flow |
| Design-system.md | Colors, type, components, status badges |
| Implementation.md | Phased build plan with checklists |
| Code-style.md | TypeScript, naming and component rules |
| Security.md | SMTP secrets, file handling, send safeguards |

## Build order

1. **Phase 1:** dashboard, Excel upload, full sheet view (no email)
2. **Phase 2:** column mapping, templates, preview, SMTP send, sent log
3. **Phase 3:** history, re-check reminders, export

Don't start a phase until the previous one passes its acceptance criteria in PRD.md.
