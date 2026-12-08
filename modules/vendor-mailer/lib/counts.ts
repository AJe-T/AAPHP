import type { Booking, BookingCounts, DelayBucket, StatusFilter } from '@/modules/vendor-mailer/types/booking';

/** A booking needs a vendor follow-up if it is undelivered or its pickup isn't scheduled. */
export function needsAction(booking: Booking): boolean {
  return booking.deliveryStatus === 'undelivered' || booking.pickupStatus === 'not_scheduled';
}

export function matchesFilter(booking: Booking, filter: StatusFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'delivered':
      return booking.deliveryStatus === 'delivered';
    case 'undelivered':
      return booking.deliveryStatus === 'undelivered';
    case 'pickup_scheduled':
      return booking.pickupStatus === 'scheduled';
    case 'pickup_not_scheduled':
      return booking.pickupStatus === 'not_scheduled';
    case 'both':
      return needsAction(booking);
    case 'actionable':
      return booking.isActionable;
  }
}

function emptyBucketCounts(): Record<DelayBucket, number> {
  return { today: 0, '24h': 0, '48h': 0, '72h': 0, '72+': 0 };
}

export function countBookings(bookings: Booking[]): BookingCounts {
  const counts: BookingCounts = {
    total: bookings.length,
    delivered: 0,
    undelivered: 0,
    deliveryUnknown: 0,
    pickupScheduled: 0,
    pickupNotScheduled: 0,
    pickupUnknown: 0,
    needsAction: 0,
    actionable: 0,
    bucketCounts: emptyBucketCounts(),
    partnerBuckets: {},
    statusCounts: {},
  };

  for (const b of bookings) {
    if (b.deliveryStatus === 'delivered') counts.delivered++;
    else if (b.deliveryStatus === 'undelivered') counts.undelivered++;
    else counts.deliveryUnknown++;

    if (b.pickupStatus === 'scheduled') counts.pickupScheduled++;
    else if (b.pickupStatus === 'not_scheduled') counts.pickupNotScheduled++;
    else counts.pickupUnknown++;

    if (needsAction(b)) counts.needsAction++;

    if (b.isActionable) {
      counts.actionable++;

      if (b.delayBucket) {
        counts.bucketCounts[b.delayBucket]++;

        // Partner × bucket matrix
        const partner = b.partnerName || b.vendorName || '(unknown)';
        if (!counts.partnerBuckets[partner]) {
          counts.partnerBuckets[partner] = emptyBucketCounts();
        }
        counts.partnerBuckets[partner][b.delayBucket]++;
      }

      // Status counts for actionable dockets
      const status = b.docketStatus || '(unknown)';
      counts.statusCounts[status] = (counts.statusCounts[status] || 0) + 1;
    }
  }
  return counts;
}

/** Filter bookings by delay bucket. */
export function filterByBucket(bookings: Booking[], bucket: DelayBucket): Booking[] {
  return bookings.filter((b) => b.isActionable && b.delayBucket === bucket);
}

/** Filter bookings by partner name. */
export function filterByPartner(bookings: Booking[], partner: string): Booking[] {
  return bookings.filter((b) => b.isActionable && (b.partnerName || b.vendorName) === partner);
}

/** Group actionable bookings by partner, then by bucket. */
export function groupByPartnerAndBucket(
  bookings: Booking[],
): Map<string, Map<DelayBucket, Booking[]>> {
  const result = new Map<string, Map<DelayBucket, Booking[]>>();
  for (const b of bookings) {
    if (!b.isActionable || !b.delayBucket) continue;
    const partner = b.partnerName || b.vendorName || '(unknown)';
    if (!result.has(partner)) result.set(partner, new Map());
    const partnerMap = result.get(partner)!;
    if (!partnerMap.has(b.delayBucket)) partnerMap.set(b.delayBucket, []);
    partnerMap.get(b.delayBucket)!.push(b);
  }
  return result;
}
