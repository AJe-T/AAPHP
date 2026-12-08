import type { Booking, EmailTemplate } from '@/modules/vendor-mailer/types/booking';
import { DELAY_BUCKET_LABELS } from '../types/booking.ts';
import { DEFAULT_TEMPLATES, STATUS_TO_TEMPLATE, BUCKET_TO_TEMPLATE } from './templateDefaults.ts';

const STORAGE_KEY = 'avaan-vendor-mailer-templates';

// ---- Template Storage (localStorage) ----

/** Stored data is untrusted (hand-edited, old versions): keep only well-formed entries. */
function isTemplate(t: unknown): t is EmailTemplate {
  if (!t || typeof t !== 'object') return false;
  const o = t as Record<string, unknown>;
  return ['id', 'name', 'subject', 'body', 'groupBy'].every((k) => typeof o[k] === 'string');
}

export function loadTemplates(): EmailTemplate[] {
  if (typeof window === 'undefined') return DEFAULT_TEMPLATES;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_TEMPLATES;
    const raw: unknown = JSON.parse(stored);
    const parsed = Array.isArray(raw) ? raw.filter(isTemplate) : [];
    // Merge: keep user edits, add any new defaults
    const byId = new Map(parsed.map((t) => [t.id, t]));
    for (const def of DEFAULT_TEMPLATES) {
      if (!byId.has(def.id)) byId.set(def.id, def);
    }
    return [...byId.values()];
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export function saveTemplates(templates: EmailTemplate[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // Private mode / quota: edits still apply for this session, just not persisted.
  }
}

export function updateTemplate(templates: EmailTemplate[], updated: EmailTemplate): EmailTemplate[] {
  const next = templates.map((t) => (t.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : t));
  saveTemplates(next);
  return next;
}

export function resetTemplatesToDefaults(): EmailTemplate[] {
  saveTemplates(DEFAULT_TEMPLATES);
  return DEFAULT_TEMPLATES;
}

// ---- Email Generation ----

export type DocketLine = {
  docketNo: string;
  partnerDocketNo: string;
  fromCity: string;
  toCity: string;
  edd: string;
  delayHours: number;
  consigneeName: string;
  status: string;
};

function buildDocketList(bookings: Booking[]): string {
  const lines = bookings.map((b, i) => {
    const num = i + 1;
    const parts = [
      `${num}. Docket No: ${b.bookingId}`,
      b.partnerDocketNo ? `   Partner AWB: ${b.partnerDocketNo}` : '',
      b.fromCity && b.toCity ? `   Route: ${b.fromCity} → ${b.toCity}` : '',
      b.estimatedDeliveryDate ? `   EDD: ${b.estimatedDeliveryDate}` : '',
      b.delayHours !== undefined && b.delayHours > 0 ? `   Delay: ${Math.round(b.delayHours)}h` : '',
      b.consigneeName ? `   Consignee: ${b.consigneeName}` : '',
      b.docketStatus ? `   Status: ${b.docketStatus}` : '',
    ];
    return parts.filter(Boolean).join('\n');
  });
  return lines.join('\n\n');
}

function buildDocketTable(bookings: Booking[]): string {
  const header = '| # | Docket No | AWB | Route | EDD | Delay | Status |';
  const sep =    '|---|-----------|-----|-------|-----|-------|--------|';
  const rows = bookings.map((b, i) => {
    const route = b.fromCity && b.toCity ? `${b.fromCity}→${b.toCity}` : '-';
    const delay = b.delayHours !== undefined && b.delayHours > 0 ? `${Math.round(b.delayHours)}h` : 'On-time';
    return `| ${i + 1} | ${b.bookingId} | ${b.partnerDocketNo || '-'} | ${route} | ${b.estimatedDeliveryDate || '-'} | ${delay} | ${b.docketStatus || '-'} |`;
  });
  return [header, sep, ...rows].join('\n');
}

export type GeneratedEmail = {
  templateId: string;
  partnerName: string;
  subject: string;
  body: string;
  docketCount: number;
  bookings: Booking[];
};

/** Populate a template with actual data. */
export function generateEmail(
  template: EmailTemplate,
  partnerName: string,
  unsorted: Booking[],
): GeneratedEmail {
  // Worst delay first, so the partner sees the most urgent dockets at the top.
  const bookings = [...unsorted].sort((a, b) => (b.delayHours ?? 0) - (a.delayHours ?? 0));
  const bucket = bookings[0]?.delayBucket;
  const vars: Record<string, string> = {
    partnerName,
    docketCount: String(bookings.length),
    docketList: buildDocketList(bookings),
    docketTable: buildDocketTable(bookings),
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    delayBucket: bucket ? DELAY_BUCKET_LABELS[bucket] : '',
    docketStatus: bookings[0]?.docketStatus || '',
  };

  let subject = template.subject;
  let body = template.body;
  for (const [key, value] of Object.entries(vars)) {
    const re = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    subject = subject.replace(re, value);
    body = body.replace(re, value);
  }

  return { templateId: template.id, partnerName, subject, body, docketCount: bookings.length, bookings };
}

/** Find the right template for a given status or bucket. */
export function findTemplate(
  templates: EmailTemplate[],
  key: string,
  mode: 'status' | 'bucket',
): EmailTemplate | undefined {
  const id = mode === 'status' ? STATUS_TO_TEMPLATE[key] : BUCKET_TO_TEMPLATE[key];
  return id ? templates.find((t) => t.id === id) : undefined;
}

/** Actionable and past its EDD. */
export function isLate(b: Booking): boolean {
  return b.isActionable && b.delayBucket !== undefined && b.delayBucket !== 'today';
}

/** Generate all emails grouped by partner, for a given set of bookings. */
export function generateAllEmails(
  templates: EmailTemplate[],
  bookings: Booking[],
  mode: 'status' | 'bucket',
): GeneratedEmail[] {
  // Group by partner. Only late dockets (EDD before today) get a follow-up in either mode;
  // on-time / due-today dockets and ones without an EDD are not emailed.
  const byPartner = new Map<string, Booking[]>();
  for (const b of bookings) {
    if (!isLate(b)) continue;
    const partner = b.partnerName || b.vendorName || '(unknown)';
    if (!byPartner.has(partner)) byPartner.set(partner, []);
    byPartner.get(partner)!.push(b);
  }

  const emails: GeneratedEmail[] = [];

  for (const [partner, partnerBookings] of byPartner) {
    if (mode === 'status') {
      // Group by docket status
      const byStatus = new Map<string, Booking[]>();
      for (const b of partnerBookings) {
        const status = b.docketStatus || '(unknown)';
        if (!byStatus.has(status)) byStatus.set(status, []);
        byStatus.get(status)!.push(b);
      }
      for (const [status, statusBookings] of byStatus) {
        const tmpl = findTemplate(templates, status, 'status');
        if (tmpl) emails.push(generateEmail(tmpl, partner, statusBookings));
      }
    } else {
      // Group by delay bucket
      const byBucket = new Map<string, Booking[]>();
      for (const b of partnerBookings) {
        const bucket = b.delayBucket!;
        if (!byBucket.has(bucket)) byBucket.set(bucket, []);
        byBucket.get(bucket)!.push(b);
      }
      for (const [bucket, bucketBookings] of byBucket) {
        const tmpl = findTemplate(templates, bucket, 'bucket');
        if (tmpl) emails.push(generateEmail(tmpl, partner, bucketBookings));
      }
    }
  }

  return emails;
}

