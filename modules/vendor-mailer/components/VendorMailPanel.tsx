'use client';

import { useState } from 'react';
import { Copy, Check, Mail, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Booking, EmailTemplate } from '@/modules/vendor-mailer/types/booking';
import { generateAllEmails, isLate, type GeneratedEmail } from '@/modules/vendor-mailer/lib/emailTemplates';

type Props = {
  bookings: Booking[];
  templates: EmailTemplate[];
};

type GroupMode = 'status' | 'bucket';

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={copy}
      className="gap-1.5"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? 'Copied!' : label}
    </Button>
  );
}

function EmailCard({ email }: { email: GeneratedEmail }) {
  const [expanded, setExpanded] = useState(false);

  const mailtoHref = `mailto:?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;

  return (
    <div className="surface rounded-xl border overflow-hidden">
      {/* Header — toggle and actions are siblings: no interactive elements nested in a <button>. */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          {expanded ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{email.partnerName}</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {email.docketCount} docket{email.docketCount !== 1 ? 's' : ''}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground mt-0.5">{email.subject}</p>
          </div>
        </button>
        <div className="flex items-center gap-2 shrink-0">
          <CopyButton text={email.body} label="Copy Email" />
          <CopyButton text={email.subject} label="Copy Subject" />
          {/* mailto has a ~2k char limit in many clients; long bodies may be cut — Copy Email is the reliable path. */}
          <a
            href={mailtoHref}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
          >
            <Mail className="size-3.5" /> Open Mail
          </a>
        </div>
      </div>

      {/* Body preview */}
      {expanded && (
        <div className="border-t px-4 py-4">
          <div className="mb-3 rounded-md bg-muted/50 px-3 py-2">
            <p className="text-xs text-muted-foreground">Subject</p>
            <p className="text-sm font-medium">{email.subject}</p>
          </div>
          <pre className="text-sm whitespace-pre-wrap leading-relaxed text-foreground/90 max-h-80 overflow-y-auto">
            {email.body}
          </pre>
        </div>
      )}
    </div>
  );
}

export function VendorMailPanel({ bookings, templates }: Props) {
  const [mode, setMode] = useState<GroupMode>('status');

  const actionable = bookings.filter((b) => b.isActionable);
  const lateCount = actionable.filter(isLate).length;
  // Most dockets first
  const emails = generateAllEmails(templates, actionable, mode).sort((a, b) => b.docketCount - a.docketCount);

  async function copyAll() {
    const combined = emails.map((e) => `--- ${e.partnerName} ---\nSubject: ${e.subject}\n\n${e.body}`).join('\n\n========================================\n\n');
    try {
      await navigator.clipboard.writeText(combined);
      toast.success(`All ${emails.length} emails copied to clipboard`);
    } catch {
      toast.error('Failed to copy');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Group by:</span>
          <div className="flex rounded-lg border overflow-hidden">
            <button
              onClick={() => setMode('status')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium transition-colors',
                mode === 'status' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
              )}
            >
              Docket Status
            </button>
            <button
              onClick={() => setMode('bucket')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium transition-colors',
                mode === 'bucket' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
              )}
            >
              Delay Bucket
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {emails.length} email{emails.length !== 1 ? 's' : ''} for {lateCount} late docket{lateCount !== 1 ? 's' : ''}
            {actionable.length > lateCount && ` · ${actionable.length - lateCount} on-time/due today not emailed`}
          </span>
          {emails.length > 0 && (
            <Button variant="outline" size="sm" onClick={copyAll} className="gap-1.5">
              <Copy className="size-3.5" /> Copy All
            </Button>
          )}
        </div>
      </div>

      {/* Email list */}
      {emails.length === 0 ? (
        <div className="surface flex flex-col items-center justify-center gap-2 rounded-xl py-12 text-center">
          <Mail className="size-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No late dockets — every actionable shipment is on-time or due today.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {emails.map((email, i) => (
            <EmailCard key={`${email.templateId}-${email.partnerName}-${i}`} email={email} />
          ))}
        </div>
      )}
    </div>
  );
}

