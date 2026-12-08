# Design System

Avaan System look: premium and calm. Ink-navy dark mode and porcelain light mode, one indigo accent,
lifted surfaces with hairline borders. Still a daily work tool, so numbers and status stay easy to read.
All modules share this theme; each module brings its own dashboard.

## Colors (CSS tokens in `app/globals.css`)

Use the token classes (`bg-background`, `bg-card`, `border-border`, `text-muted-foreground`, `bg-primary`…),
never raw hex. Dark mode follows the OS setting.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | porcelain `oklch(0.978 0.004 272)` | ink navy `oklch(0.155 0.018 272)` | Page background |
| `card` | white | `oklch(0.195 0.02 272)` | Cards, panels, table |
| `border` | `oklch(0.915 0.009 272)` | white 8% | Hairlines |
| `foreground` | `oklch(0.21 0.03 272)` | `oklch(0.96 0.006 272)` | Main text |
| `muted-foreground` | `oklch(0.5 0.025 272)` | `oklch(0.71 0.02 272)` | Labels, hints |
| `primary` | indigo `oklch(0.51 0.2 276)` | soft indigo `oklch(0.72 0.15 280)` | Buttons, links, focus, single-series charts |
| `sidebar` | near-white | deeper ink | App sidebar |

Utilities: `surface` (the one card style: radius, border, card bg, soft shadow) and `app-glow`
(faint accent glow at the top of the workspace).

### Status colors

| Status | Badge | Card accent |
|---|---|---|
| Delivered | `bg-emerald-100 text-emerald-800` | emerald-500 |
| Undelivered | `bg-red-100 text-red-800` | red-500 |
| Pickup scheduled | `bg-sky-100 text-sky-800` | sky-500 |
| Pickup not scheduled | `bg-amber-100 text-amber-800` | amber-500 |
| Unknown | `bg-slate-100 text-slate-600` | slate-400 |

Never use color alone — every badge has a text label.

## Typography

- Body: Inter (`font-sans`). Headings and hero numbers: Plus Jakarta Sans (`font-heading`, applied to h1–h3).
- Page title 24px semibold, KPI numbers 30px semibold `tabular-nums`, body 14px, table 13px.

## Spacing and layout

- App shell: collapsible sidebar (Ctrl+B) listing modules from `modules/registry.ts`, top bar with breadcrumb.
- 4px base grid; KPI tiles `p-4`, panels `p-5`, gaps `gap-4`.
- Max width `max-w-screen-2xl`, `px-4 md:px-8`.
- KPI tiles: 5-column grid on desktop, 2 on tablet, 1 on mobile. Overview panels on a 12-column grid.

## Charts

Plain HTML/CSS, no chart library. Status charts reuse the badge colours (always with labels and a
legend); single-series charts (bar lists, timeline) use `primary` only. Every bar has a hover tooltip.

## Components (shadcn/ui)

Button, Card, Badge, Input, Select, Checkbox, Dialog, Sheet (drawer), Tabs, Table, Toast (sonner), Progress, Tooltip, DropdownMenu.

### Custom
- `StatusBadge` — `type: 'pickup' | 'delivery'`, `value`.
- `SummaryCard` — label, count, accent, `active`, `onClick`.
- `UploadZone` — drag states: idle / hover / parsing / error.

## States

- **Empty:** illustration-free, one clear drop zone.
- **Loading:** skeleton cards + table rows.
- **Error:** inline red text under the drop zone + toast.
- **Focus:** `ring-2 ring-primary ring-offset-2` on all interactive elements.
