const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;
const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);
// Only treat numbers in this range as Excel date serials (1970-01-01 .. 2099-12-31),
// so quantities, weights and pincodes are never mistaken for dates.
const MIN_EXCEL_SERIAL = 25_569;
const MAX_EXCEL_SERIAL = 73_050;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const ISO_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/;
// Day-first, as Indian booking sheets write dates: 05/11/2026, 5-11-26, 05.11.2026
const DMY_RE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?: .*)?$/;
// 05-Nov-2026, 5 Nov 2026, 05 November, 2026
const D_MON_Y_RE = /^(\d{1,2})[ -]([a-z]{3})[a-z]*[ ,-]+(\d{4}|\d{2})$/i;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Builds `YYYY-MM-DD`, or null when the parts are not a real calendar date. */
function ymd(year: number, month: number, day: number): string | null {
  const d = new Date(Date.UTC(year, month - 1, day));
  const isReal =
    d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
  return isReal ? `${year}-${pad(month)}-${pad(day)}` : null;
}

function fullYear(text: string): number {
  const year = Number(text);
  return text.length === 2 ? 2000 + year : year;
}

function parseDateString(text: string): string | null {
  const iso = ISO_RE.exec(text);
  if (iso) return ymd(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  // ponytail: day-first only; a US-style sheet (MM/DD) needs a format option in Phase 2 mapping.
  const dmy = DMY_RE.exec(text);
  if (dmy) return ymd(fullYear(dmy[3]), Number(dmy[2]), Number(dmy[1]));

  const named = D_MON_Y_RE.exec(text);
  if (named) {
    const month = MONTHS.indexOf(named[2].toLowerCase()) + 1;
    return month > 0 ? ymd(fullYear(named[3]), month, Number(named[1])) : null;
  }
  return null;
}

/**
 * Converts a cell value to `YYYY-MM-DD`, or null if it is not a date.
 * Handles JS Dates (SheetJS `cellDates`), Excel serial numbers and common text formats.
 */
export function toIsoDate(value: unknown): string | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    // SheetJS builds dates in local time with occasional sub-minute drift; round it away.
    const d = new Date(Math.round(value.getTime() / MS_PER_MINUTE) * MS_PER_MINUTE);
    return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < MIN_EXCEL_SERIAL || value > MAX_EXCEL_SERIAL) {
      return null;
    }
    const d = new Date(EXCEL_EPOCH_UTC + Math.floor(value) * MS_PER_DAY);
    return ymd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  if (typeof value === 'string') return parseDateString(value.trim());
  return null;
}
