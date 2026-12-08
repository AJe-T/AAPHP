# Code Style

## General

- TypeScript `strict: true`. No `any` — use `unknown` and narrow.
- Small functions, small components (< ~150 lines). Split when bigger.
- Pure logic lives in `lib/` with no React imports, so it's easy to test.
- Server-only code (`lib/mailer.ts`) starts with `import 'server-only';`.

## Naming

| Thing | Style | Example |
|---|---|---|
| Components | PascalCase file + export | `SummaryCards.tsx` |
| Hooks | `useX` camelCase | `useBookings.ts` |
| Lib modules | camelCase | `parseExcel.ts` |
| Types | PascalCase | `Booking`, `SendLog` |
| Constants | UPPER_SNAKE | `DEFAULT_PAGE_SIZE` |
| Booleans | `is/has/can` | `isParsing`, `hasEmail` |

## React

- Function components only. Named exports (except Next.js pages/layouts).
- `'use client'` only where needed (interactive components).
- Derive, don't duplicate state (`useMemo` for filtered rows and counts).
- Keys: `booking.rowIndex`, never array index alone.

## Styling

- Tailwind utility classes; use `clsx` for conditionals.
- Use the tokens in Design-system.md; no random hex values.

## Errors

- `lib/` functions return `{ ok: true, data } | { ok: false, error }` for expected failures (bad file, missing column). Throw only for bugs.
- Every user-facing error gets a toast with a plain-language message.

## Git

- Branches: `feat/upload`, `feat/send-queue`, `fix/date-parsing`.
- Commits: `feat: add summary cards`, `fix: handle blank pickup dates`.
- Commit after each checklist item in Implementation.md.

## Formatting

Prettier defaults + ESLint (Next config). Run `npm run lint` before committing.
