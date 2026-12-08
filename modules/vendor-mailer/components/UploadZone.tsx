'use client';

import { useState, type DragEvent } from 'react';
import { FileSpreadsheet, Loader2 } from 'lucide-react';
import { ACCEPTED_EXTENSIONS } from '@/modules/vendor-mailer/lib/parseExcel';
import { cn } from '@/lib/utils';

type UploadZoneProps = {
  onFile: (file: File) => void;
  parsingFileName: string | null;
  error: string | null;
};

export const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.join(',');

/** Drop zone + file picker. States: idle / hover / parsing / error. */
export function UploadZone({ onFile, parsingFileName, error }: UploadZoneProps) {
  const [isHovering, setIsHovering] = useState(false);
  const isParsing = parsingFileName !== null;

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsHovering(false);
    const file = event.dataTransfer.files[0];
    if (file && !isParsing) onFile(file);
  }

  return (
    <div className="w-full">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsHovering(true);
        }}
        onDragLeave={() => setIsHovering(false)}
        onDrop={handleDrop}
        aria-busy={isParsing}
        className={cn(
          'flex min-h-72 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed bg-card/60 p-10 text-center shadow-(--surface-shadow) backdrop-blur transition-colors',
          'focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-background',
          isHovering ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60',
          error && !isHovering && 'border-red-500/70',
          isParsing && 'pointer-events-none opacity-80',
        )}
      >
        {isParsing ? (
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        ) : (
          <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg shadow-primary/25"><FileSpreadsheet className="size-7" aria-hidden /></span>
        )}
        <span className="text-base font-medium">
          {isParsing ? `Reading ${parsingFileName}…` : 'Drop booking Excel here or click to browse'}
        </span>
        <span className="text-muted-foreground">.xlsx · .xls · .csv — up to 20 MB. The file stays on this computer.</span>
        <input
          type="file"
          accept={ACCEPT_ATTR}
          className="sr-only"
          disabled={isParsing}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ''; // allow re-picking the same file
            if (file) onFile(file);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
