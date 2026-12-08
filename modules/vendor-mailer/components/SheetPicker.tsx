'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type SheetPickerProps = {
  sheetNames: string[];
  activeSheet: string;
  onChange: (sheetName: string) => void;
};

/** Only rendered when the workbook has more than one sheet with data. */
export function SheetPicker({ sheetNames, activeSheet, onChange }: SheetPickerProps) {
  if (sheetNames.length < 2) return null;
  return (
    <div className="flex items-center gap-2">
      <span id="sheet-label" className="text-muted-foreground">
        Sheet
      </span>
      <Select value={activeSheet} onValueChange={onChange}>
        <SelectTrigger aria-labelledby="sheet-label" className="min-w-40 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sheetNames.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
