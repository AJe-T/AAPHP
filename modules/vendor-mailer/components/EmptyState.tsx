import { BarChart3, MailCheck, Upload } from 'lucide-react';
import { UploadZone } from '@/modules/vendor-mailer/components/UploadZone';

type EmptyStateProps = {
  onFile: (file: File) => void;
  parsingFileName: string | null;
  error: string | null;
};

const STEPS = [
  { icon: Upload, title: 'Upload', text: 'Drop the day’s booking sheet' },
  { icon: BarChart3, title: 'Review', text: 'Dashboard of delivery & pickup status' },
  { icon: MailCheck, title: 'Follow up', text: 'Email vendors one booking at a time (Phase 2)' },
];

export function EmptyState(props: EmptyStateProps) {
  return (
    <section aria-labelledby="empty-title" className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-10">
      <div className="text-center">
        <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Vendor Follow-up</p>
        <h1 id="empty-title" className="mt-2 text-3xl font-semibold">
          What needs chasing today?
        </h1>
        <p className="mt-2 text-muted-foreground">
          Upload a booking sheet to see every undelivered booking and every pickup that isn&apos;t scheduled yet.
        </p>
      </div>
      <UploadZone {...props} />
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="surface flex items-start gap-3 p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-4" aria-hidden />
            </span>
            <span>
              <span className="block font-medium">
                {i + 1}. {title}
              </span>
              <span className="text-xs text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
