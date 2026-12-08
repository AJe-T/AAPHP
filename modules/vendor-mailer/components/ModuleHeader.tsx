'use client';

import { useRef } from 'react';
import { FileSpreadsheet, Loader2, Truck, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SheetPicker } from '@/modules/vendor-mailer/components/SheetPicker';
import { ACCEPT_ATTR } from '@/modules/vendor-mailer/components/UploadZone';

type ModuleHeaderProps = {
  fileName: string;
  rowCount: number;
  sheetNames: string[];
  activeSheet: string | null;
  parsingFileName: string | null;
  onSheetChange: (sheet: string) => void;
  onFile: (file: File) => void;
};

export function ModuleHeader(props: ModuleHeaderProps) {
  const { fileName, rowCount, sheetNames, activeSheet, parsingFileName } = props;
  const replaceInput = useRef<HTMLInputElement>(null);
  const isParsing = parsingFileName !== null;

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg shadow-primary/20">
          <Truck className="size-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-semibold">Vendor Follow-up</h1>
          <p className="text-muted-foreground">Delivery and pickup status from your booking sheet</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="surface flex h-9 max-w-80 items-center gap-2 px-3" title={fileName}>
          <FileSpreadsheet className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
          <span className="truncate font-medium">{fileName}</span>
          <span className="shrink-0 text-muted-foreground tabular-nums">· {rowCount.toLocaleString('en-IN')} rows</span>
        </div>
        {activeSheet && <SheetPicker sheetNames={sheetNames} activeSheet={activeSheet} onChange={props.onSheetChange} />}
        <input
          ref={replaceInput}
          type="file"
          accept={ACCEPT_ATTR}
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) props.onFile(file);
          }}
        />
        <Button variant="outline" className="h-9" disabled={isParsing} onClick={() => replaceInput.current?.click()}>
          {isParsing ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
          {isParsing ? `Reading ${parsingFileName}…` : 'Replace file'}
        </Button>
      </div>
    </header>
  );
}
