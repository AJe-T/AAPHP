# Security

## Secrets

- SMTP credentials live only in `.env.local` (local) or Vercel environment variables.
- Never prefix them with `NEXT_PUBLIC_`.
- `.env.local` is in `.gitignore`. Commit only `.env.example` with blank values.
- Use an **app password** for Gmail / Microsoft 365, not the main account password.
- ⚠️ Before connecting a company mailbox, confirm with your manager/IT that it's allowed for a personal tool.

## Booking data

- Phase 1 parses files in the browser; nothing is uploaded or stored server-side.
- Don't log full rows to the console in production.
- Don't commit real booking sheets. Keep test fixtures fake.

## Send safeguards

- No send without preview + explicit confirm dialog.
- Validate every `to` address with Zod (`z.string().email()`).
- `/api/send` accepts **one** recipient per request; reject arrays or comma-separated lists.
- Cap a single run (e.g. 500 emails) and require a second confirm above 100.
- Duplicate guard: same booking + type within 24h → warning, skipped unless overridden.
- Sequential sending with `SEND_DELAY_MS` delay to avoid rate limits and spam flags.

## API route hardening

- Node runtime; validate body with Zod; return 400 on bad input.
- If deployed publicly, protect `/api/send` (at minimum a shared secret header from `.env`, or Vercel password protection) so strangers can't use it as an open mail relay.
- Escape template values when rendering HTML (no raw HTML injection from cell values).

## File handling

- Accept only `.xlsx`, `.xls`, `.csv`; max size 20 MB.
- Wrap parsing in try/catch; corrupted files show an error, never crash the page.
- Keep the `xlsx` package up to date (install from the SheetJS CDN tarball if npm's version is outdated).
