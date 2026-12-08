import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { DeliveryStatus, PickupStatus } from '@/modules/vendor-mailer/types/booking';

type StatusBadgeProps =
  | { type: 'pickup'; value: PickupStatus }
  | { type: 'delivery'; value: DeliveryStatus };

const UNKNOWN = { label: 'Unknown', className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' };

const PICKUP: Record<PickupStatus, { label: string; className: string }> = {
  scheduled: { label: 'Scheduled', className: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' },
  not_scheduled: { label: 'Not scheduled', className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  unknown: UNKNOWN,
};

const DELIVERY: Record<DeliveryStatus, { label: string; className: string }> = {
  delivered: { label: 'Delivered', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  undelivered: { label: 'Undelivered', className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' },
  unknown: UNKNOWN,
};

/** Text shown in the badge; also used for table sorting and search. */
export function statusLabel(props: StatusBadgeProps): string {
  return props.type === 'pickup' ? PICKUP[props.value].label : DELIVERY[props.value].label;
}

export function StatusBadge(props: StatusBadgeProps) {
  const style = props.type === 'pickup' ? PICKUP[props.value] : DELIVERY[props.value];
  return <Badge className={cn('rounded-md', style.className)}>{style.label}</Badge>;
}
