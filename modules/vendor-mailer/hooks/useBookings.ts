import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { SheetRow, StatusFilter } from '@/modules/vendor-mailer/types/booking';
import { checkFile, parseExcel, type ParsedWorkbook } from '@/modules/vendor-mailer/lib/parseExcel';
import { autoDetect } from '@/modules/vendor-mailer/lib/autoDetect';
import { normalize } from '@/modules/vendor-mailer/lib/normalize';
import { countBookings, matchesFilter } from '@/modules/vendor-mailer/lib/counts';
import {
  bookingsTimeline,
  breakdownSkipList,
  columnBreakdowns,
  dataQuality,
  vendorSummary,
} from '@/modules/vendor-mailer/lib/insights';

type LoadedWorkbook = ParsedWorkbook & { fileName: string; activeSheet: string };

const NO_ROWS: SheetRow[] = [];

/** Upload state + everything derived from it. Bookings and counts are never stored twice. */
export function useBookings() {
  const [workbook, setWorkbook] = useState<LoadedWorkbook | null>(null);
  const [parsingFileName, setParsingFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const rows = workbook ? workbook.rowsBySheet[workbook.activeSheet] : NO_ROWS;
  const headers = useMemo(() => Object.keys(rows[0]?.values ?? {}), [rows]);
  const detection = useMemo(() => autoDetect(headers), [headers]);
  const bookings = useMemo(() => normalize(rows, detection.mapping), [rows, detection]);
  const counts = useMemo(() => countBookings(bookings), [bookings]);
  const actionableBookings = useMemo(() => bookings.filter((b) => b.isActionable), [bookings]);
  const insights = useMemo(
    () => ({
      vendors: vendorSummary(bookings),
      timeline: bookingsTimeline(bookings),
      quality: dataQuality(bookings),
      breakdowns: columnBreakdowns(rows, headers, breakdownSkipList(detection.mapping)),
    }),
    [bookings, rows, headers, detection],
  );
  const filteredBookings = useMemo(
    () => bookings.filter((b) => matchesFilter(b, filter)),
    [bookings, filter],
  );

  function fail(message: string) {
    setError(message);
    toast.error(message);
  }

  async function loadFile(file: File) {
    const check = checkFile(file.name, file.size);
    if (!check.ok) return fail(check.error);

    setParsingFileName(file.name);
    setError(null);
    try {
      const result = parseExcel(file.name, await file.arrayBuffer());
      if (!result.ok) return fail(result.error);
      setWorkbook({ ...result.data, fileName: file.name, activeSheet: result.data.sheetNames[0] });
      setFilter('all');
      setSearch('');
    } catch {
      fail(`"${file.name}" could not be opened. Try saving it again from Excel.`);
    } finally {
      setParsingFileName(null);
    }
  }

  function selectSheet(sheetName: string) {
    setWorkbook((current) => (current ? { ...current, activeSheet: sheetName } : current));
    setFilter('all');
  }

  return {
    fileName: workbook?.fileName ?? null,
    sheetNames: workbook?.sheetNames ?? [],
    activeSheet: workbook?.activeSheet ?? null,
    headers,
    missingFields: detection.missing,
    bookings,
    filteredBookings,
    actionableBookings,
    counts,
    insights,
    filter,
    setFilter,
    search,
    setSearch,
    error,
    parsingFileName,
    isParsing: parsingFileName !== null,
    loadFile,
    selectSheet,
  };
}
