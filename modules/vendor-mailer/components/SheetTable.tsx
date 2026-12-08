'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusLabel } from '@/modules/vendor-mailer/components/StatusBadge';
import { cn, FOCUS_RING } from '@/lib/utils';
import type { Booking } from '@/modules/vendor-mailer/types/booking';

export const DEFAULT_PAGE_SIZE = 50;

type SheetTableProps = {
  bookings: Booking[];
  headers: string[];
  search: string;
};

const cellText = (value: unknown): string => String(value ?? '');

// Case-insensitive "contains" over every column, including the badge labels.
const containsText: FilterFn<Booking> = (row, columnId, query: string) =>
  cellText(row.getValue(columnId)).toLowerCase().includes(query.toLowerCase());

function buildColumns(headers: string[]): ColumnDef<Booking>[] {
  return [
    {
      id: '__pickup',
      header: 'Pickup',
      accessorFn: (b) => statusLabel({ type: 'pickup', value: b.pickupStatus }),
      cell: ({ row }) => <StatusBadge type="pickup" value={row.original.pickupStatus} />,
    },
    {
      id: '__delivery',
      header: 'Delivery',
      accessorFn: (b) => statusLabel({ type: 'delivery', value: b.deliveryStatus }),
      cell: ({ row }) => <StatusBadge type="delivery" value={row.original.deliveryStatus} />,
    },
    ...headers.map<ColumnDef<Booking>>((header) => ({
      id: header,
      header,
      accessorFn: (b) => b.raw[header],
      cell: (info) => cellText(info.getValue()),
    })),
  ];
}

function rowTint(b: Booking): string | undefined {
  if (b.deliveryStatus === 'undelivered') return 'bg-red-50/60 dark:bg-red-950/20';
  if (b.pickupStatus === 'not_scheduled') return 'bg-amber-50/60 dark:bg-amber-950/20';
  return undefined;
}

export function SheetTable({ bookings, headers, search }: SheetTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const globalFilter = useDeferredValue(search); // keeps typing snappy on big sheets
  const columns = useMemo(() => buildColumns(headers), [headers]);

  // React Compiler is off; TanStack v8 works fine with plain React memoisation.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: bookings,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    globalFilterFn: containsText,
    getColumnCanGlobalFilter: () => true,
    defaultColumn: { sortingFn: 'alphanumeric' },
    getRowId: (b) => String(b.rowIndex),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: DEFAULT_PAGE_SIZE, pageIndex: 0 } },
  });

  const { pageIndex, pageSize } = table.getState().pagination;
  const matched = table.getFilteredRowModel().rows.length;
  const first = matched === 0 ? 0 : pageIndex * pageSize + 1;
  const last = Math.min(matched, (pageIndex + 1) * pageSize);

  return (
    <div className="surface overflow-hidden">
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[13px]">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
                  return (
                    <th
                      key={header.id}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
                      className="sticky top-0 z-10 border-b bg-card px-3 py-2.5 text-left text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase"
                    >
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn('inline-flex items-center gap-1 rounded hover:text-foreground', FOCUS_RING)}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <SortIcon className={cn('size-3.5', !sorted && 'opacity-40')} aria-hidden />
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={cn('hover:bg-muted/60', rowTint(row.original))}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="max-w-xs truncate border-b px-3 py-2" title={cellText(cell.getValue())}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {matched === 0 && <p className="p-8 text-center text-muted-foreground">No bookings match this filter or search.</p>}
      </div>
      <div className="flex items-center justify-between gap-4 border-t px-3 py-2 text-muted-foreground">
        <span className="tabular-nums">
          {first.toLocaleString('en-IN')}–{last.toLocaleString('en-IN')} of {matched.toLocaleString('en-IN')}
        </span>
        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            Page {pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </span>
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
