import type { Booking } from '@/modules/vendor-mailer/types/booking';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
};

type QueryResult = { text: string; data?: Booking[] };

const num = (n: number) => n.toLocaleString('en-IN');

function matchesAny(text: string, ...terms: string[]): boolean {
  const lower = text.toLowerCase();
  return terms.some((t) => lower.includes(t));
}

function extractPartnerName(query: string, bookings: Booking[]): string | null {
  const partners = new Set<string>();
  for (const b of bookings) {
    if (b.partnerName) partners.add(b.partnerName.toLowerCase());
  }
  const lower = query.toLowerCase();
  for (const p of partners) {
    if (lower.includes(p)) return p;
  }
  return null;
}

function extractCity(query: string, bookings: Booking[]): string | null {
  const cities = new Set<string>();
  for (const b of bookings) {
    if (b.fromCity) cities.add(b.fromCity.toLowerCase());
    if (b.toCity) cities.add(b.toCity.toLowerCase());
  }
  const lower = query.toLowerCase();
  for (const c of cities) {
    if (lower.includes(c)) return c;
  }
  return null;
}

function extractStatus(query: string): string | null {
  const statuses = [
    'in transit', 'picked from sender', 'out for delivery',
    'undelivered', 'arrived at destination', 'delivered', 'cancelled',
  ];
  const lower = query.toLowerCase();
  return statuses.find((s) => lower.includes(s)) ?? null;
}

function extractBucket(query: string): string | null {
  if (/72\+|72 ?\+|more than 72|over 72/i.test(query)) return '72+';
  if (/72\s*h/i.test(query)) return '72h';
  if (/48\s*h/i.test(query)) return '48h';
  if (/24\s*h/i.test(query)) return '24h';
  if (/today|on.?time/i.test(query)) return 'today';
  return null;
}

/** Simple local query engine for booking data. */
export function processQuery(query: string, bookings: Booking[]): QueryResult {
  const actionable = bookings.filter((b) => b.isActionable);
  const lower = query.toLowerCase();

  // Total / count queries
  if (matchesAny(lower, 'how many', 'total', 'count')) {
    const partner = extractPartnerName(query, bookings);
    const bucket = extractBucket(query);
    const status = extractStatus(query);
    const city = extractCity(query, bookings);

    let filtered = actionable;
    const filters: string[] = [];

    if (partner) {
      filtered = filtered.filter((b) => (b.partnerName || '').toLowerCase() === partner);
      filters.push(`partner: ${partner}`);
    }
    if (bucket) {
      filtered = filtered.filter((b) => b.delayBucket === bucket);
      filters.push(`bucket: ${bucket}`);
    }
    if (status) {
      filtered = filtered.filter((b) => (b.docketStatus || '').toLowerCase().includes(status));
      filters.push(`status: ${status}`);
    }
    if (city) {
      filtered = filtered.filter(
        (b) => (b.fromCity || '').toLowerCase() === city || (b.toCity || '').toLowerCase() === city,
      );
      filters.push(`city: ${city}`);
    }

    const filterDesc = filters.length > 0 ? ` (filtered by ${filters.join(', ')})` : '';
    return {
      text: `There are **${num(filtered.length)}** actionable docket(s)${filterDesc} out of **${num(bookings.length)}** total bookings.`,
      data: filtered.length <= 20 ? filtered : undefined,
    };
  }

  // Partner summary
  if (matchesAny(lower, 'partner', 'vendor', 'carrier')) {
    const partner = extractPartnerName(query, bookings);
    if (partner) {
      const pBookings = actionable.filter((b) => (b.partnerName || '').toLowerCase() === partner);
      const buckets: Record<string, number> = {};
      for (const b of pBookings) {
        const bucket = b.delayBucket || 'unknown';
        buckets[bucket] = (buckets[bucket] || 0) + 1;
      }
      const bucketStr = Object.entries(buckets)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      return {
        text: `**${partner}** has **${num(pBookings.length)}** actionable docket(s).\n\nDelay breakdown: ${bucketStr || 'none'}`,
        data: pBookings.length <= 20 ? pBookings : undefined,
      };
    }

    // All partners summary
    const partnerMap = new Map<string, number>();
    for (const b of actionable) {
      const p = b.partnerName || b.vendorName || '(unknown)';
      partnerMap.set(p, (partnerMap.get(p) || 0) + 1);
    }
    const lines = [...partnerMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([p, c]) => `- **${p}**: ${num(c)} dockets`);
    return { text: `**Partner Summary (Actionable Dockets):**\n\n${lines.join('\n')}` };
  }

  // Delay / delayed queries
  if (matchesAny(lower, 'delay', 'late', 'overdue', 'behind')) {
    const bucket = extractBucket(query);
    const partner = extractPartnerName(query, bookings);

    let filtered = actionable.filter((b) => b.delayBucket && b.delayBucket !== 'today');
    if (bucket) filtered = filtered.filter((b) => b.delayBucket === bucket);
    if (partner) filtered = filtered.filter((b) => (b.partnerName || '').toLowerCase() === partner);

    const avgDelay = filtered.length > 0
      ? Math.round(filtered.reduce((s, b) => s + (b.delayHours || 0), 0) / filtered.length)
      : 0;

    return {
      text: `**${num(filtered.length)}** docket(s) are delayed${bucket ? ` (${bucket} bucket)` : ''}${partner ? ` for ${partner}` : ''}.\n\nAverage delay: **${avgDelay} hours**.`,
      data: filtered.length <= 20 ? filtered : undefined,
    };
  }

  // Average query
  if (matchesAny(lower, 'average', 'avg', 'mean')) {
    const partner = extractPartnerName(query, bookings);
    let filtered = actionable;
    if (partner) filtered = filtered.filter((b) => (b.partnerName || '').toLowerCase() === partner);

    const delayed = filtered.filter((b) => b.delayHours && b.delayHours > 0);
    const avgDelay = delayed.length > 0
      ? Math.round(delayed.reduce((s, b) => s + (b.delayHours || 0), 0) / delayed.length)
      : 0;

    return {
      text: `Average delay${partner ? ` for ${partner}` : ''}: **${avgDelay} hours** across **${num(delayed.length)}** delayed docket(s).`,
    };
  }

  // Show / list queries
  if (matchesAny(lower, 'show', 'list', 'display', 'find', 'get')) {
    const partner = extractPartnerName(query, bookings);
    const bucket = extractBucket(query);
    const status = extractStatus(query);
    const city = extractCity(query, bookings);

    let filtered = actionable;
    if (partner) filtered = filtered.filter((b) => (b.partnerName || '').toLowerCase() === partner);
    if (bucket) filtered = filtered.filter((b) => b.delayBucket === bucket);
    if (status) filtered = filtered.filter((b) => (b.docketStatus || '').toLowerCase().includes(status));
    if (city) {
      filtered = filtered.filter(
        (b) => (b.fromCity || '').toLowerCase() === city || (b.toCity || '').toLowerCase() === city,
      );
    }

    return {
      text: `Found **${num(filtered.length)}** docket(s) matching your query.`,
      data: filtered.slice(0, 25),
    };
  }

  // Bucket summary
  if (matchesAny(lower, 'bucket', 'breakdown', 'distribution', 'summary', 'overview')) {
    const buckets: Record<string, number> = {};
    for (const b of actionable) {
      const bucket = b.delayBucket || 'unknown';
      buckets[bucket] = (buckets[bucket] || 0) + 1;
    }
    const lines = Object.entries(buckets)
      .map(([k, v]) => `- **${k}**: ${num(v)} dockets`)
      .join('\n');
    return {
      text: `**Delay Bucket Summary:**\n\n${lines}\n\nTotal actionable: **${num(actionable.length)}**`,
    };
  }

  // Worst / most queries
  if (matchesAny(lower, 'worst', 'most', 'highest', 'top')) {
    const partnerDelay = new Map<string, { total: number; count: number }>();
    for (const b of actionable) {
      if (!b.delayHours || b.delayHours <= 0) continue;
      const p = b.partnerName || b.vendorName || '(unknown)';
      const entry = partnerDelay.get(p) || { total: 0, count: 0 };
      entry.total += b.delayHours;
      entry.count++;
      partnerDelay.set(p, entry);
    }
    const ranked = [...partnerDelay.entries()]
      .map(([p, d]) => ({ partner: p, avg: Math.round(d.total / d.count), count: d.count }))
      .sort((a, b) => b.avg - a.avg);
    const lines = ranked.map(
      (r, i) => `${i + 1}. **${r.partner}** — avg delay: ${r.avg}h (${r.count} delayed dockets)`,
    );
    return { text: `**Partners by Average Delay (Worst First):**\n\n${lines.join('\n')}` };
  }

  // Fallback
  return {
    text: `I can help you with booking data queries. Try asking:\n\n- "How many dockets are delayed by 72+ hours?"\n- "Show me all Gati dockets"\n- "Which partner has the most delays?"\n- "What's the average delay for Blue Dart?"\n- "Show me the delay bucket summary"\n- "List all dockets going to Mumbai"\n- "How many undelivered dockets does Delhivery have?"`,
  };
}

