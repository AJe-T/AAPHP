# App Flow

## Phase 1 — single tab

```
[Empty state] → upload file → (pick sheet) → [Dashboard + full table] → filter / search
```

### 1. Empty state
- Title "Vendor Follow-up", short line of help text.
- Large drop zone: "Drop booking Excel here or click to browse" (`.xlsx .xls .csv`).

### 2. Upload
- Show spinner + file name while parsing.
- Errors: wrong type, empty file, no header row → toast + stay on empty state.

### 3. Sheet picker (only if > 1 sheet)
- Dropdown above the table; switching re-parses that sheet.

### 4. Dashboard
- Top bar: file name, row count, "Replace file" button.
- Summary cards (click = filter):
  - Total
  - Delivered (green)
  - Undelivered (red)
  - Pickup scheduled (blue)
  - Pickup not scheduled (amber)
- Status chips: All · Undelivered · Pickup not scheduled · Both.
- Search box (all columns).

### 5. Full sheet table
- All original columns + two computed badge columns: **Pickup**, **Delivery**.
- Sort by any column, 50 rows/page, sticky header, horizontal scroll for wide sheets.
- Rows needing action get a subtle tint.

## Phase 2 — email flow

```
Dashboard → Map columns (first time) → select rows → Compose → Preview → Confirm → Sending → Results
```

1. **Map columns** (dialog, opens automatically if auto-detect is unsure): dropdown per field + value mapping chips. "Save mapping".
2. **Select rows**: checkboxes; "Select all filtered" button. Rows with no email are disabled with a tooltip.
3. **Compose**: choose email type (auto-set from the filter), edit template, insert placeholder buttons.
4. **Preview**: one card per email showing To, Subject, Body. Duplicate warnings and missing-email rows shown at top.
5. **Confirm**: dialog "Send N emails to M vendors?" — needs an explicit click.
6. **Sending**: progress bar, live list of sent / failed, "Pause" button.
7. **Results**: summary, "Retry failed", link to Sent Log drawer.

## Sent log drawer
Table: time, booking ID, vendor, email, type, status, error. Filter by date / status. "Export CSV" (Phase 3).
