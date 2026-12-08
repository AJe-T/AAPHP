import * as XLSX from 'xlsx';
import type { CellValue, Result, SheetRow } from '@/modules/vendor-mailer/types/booking';
import { toIsoDate } from './dates.ts';

export const ACCEPTED_EXTENSIONS = ['.xlsx', '.xls', '.csv'] as const;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

export type ParsedWorkbook = {
  sheetNames: string[]; // only sheets that have a header row and data
  rowsBySheet: Record<string, SheetRow[]>;
};

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot).toLowerCase();
}

/** Cheap checks to run before reading the file into memory. */
export function checkFile(fileName: string, sizeBytes: number): Result<null> {
  const ext = extensionOf(fileName);
  if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(ext)) {
    return { ok: false, error: `"${fileName}" is not a supported file. Use .xlsx, .xls or .csv.` };
  }
  if (sizeBytes === 0) return { ok: false, error: `"${fileName}" is empty.` };
  if (sizeBytes > MAX_FILE_BYTES) {
    return { ok: false, error: `"${fileName}" is larger than 20 MB.` };
  }
  return { ok: true, data: null };
}

function toCell(value: unknown): CellValue {
  if (value instanceof Date) return toIsoDate(value) ?? '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  return '';
}

function isBlank(value: CellValue): boolean {
  return typeof value === 'string' && value.trim() === '';
}

function sheetRows(sheet: XLSX.WorkSheet): SheetRow[] {
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  const headers = Object.keys(json[0] ?? {});
  // SheetJS names blank header cells "__EMPTY", "__EMPTY_1", ... A sheet with no real header is unusable.
  if (headers.every((h) => h.startsWith('__EMPTY'))) return [];

  const rows: SheetRow[] = [];
  json.forEach((record, i) => {
    const values: Record<string, CellValue> = {};
    for (const [key, value] of Object.entries(record)) values[key.trim()] = toCell(value);
    if (Object.values(values).every(isBlank)) return;
    // __rowNum__ is SheetJS's non-enumerable 0-based sheet row index.
    const rowNum = (record as { __rowNum__?: number }).__rowNum__;
    rows.push({ rowNumber: rowNum === undefined ? i + 2 : rowNum + 1, values });
  });
  return rows;
}

/** File bytes → every sheet's rows. Runs in the browser; the file never leaves the machine. */
export function parseExcel(fileName: string, data: ArrayBuffer): Result<ParsedWorkbook> {
  const check = checkFile(fileName, data.byteLength);
  if (!check.ok) return check;

  let workbook: XLSX.WorkBook;
  try {
    // raw for CSV keeps text as typed, so "05/11/2026" isn't guessed as US month-first.
    const isCsv = extensionOf(fileName) === '.csv';
    workbook = XLSX.read(data, { type: 'array', cellDates: true, raw: isCsv });
  } catch {
    return {
      ok: false,
      error: `"${fileName}" could not be read. It may be corrupted or password-protected.`,
    };
  }

  const rowsBySheet: Record<string, SheetRow[]> = {};
  for (const name of workbook.SheetNames) rowsBySheet[name] = sheetRows(workbook.Sheets[name]);

  const sheetNames = workbook.SheetNames.filter((name) => rowsBySheet[name].length > 0);
  if (sheetNames.length === 0) {
    return {
      ok: false,
      error: `No data found in "${fileName}". It needs a header row and at least one data row.`,
    };
  }
  return { ok: true, data: { sheetNames, rowsBySheet } };
}
