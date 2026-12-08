import type { useBookings } from '@/modules/vendor-mailer/hooks/useBookings';
import { BreakdownPanels } from './BreakdownPanels';
import { FollowUpPanel, StatusSplitPanel } from './StatusPanels';
import { TimelinePanel } from './TimelinePanel';
import { VendorPanel } from './VendorPanel';

type OverviewTabProps = {
  data: ReturnType<typeof useBookings>;
  onReviewFollowUps: () => void;
};

/** Vendor Follow-up module dashboard: everything derived from the uploaded sheet. */
export function OverviewTab({ data, onReviewFollowUps }: OverviewTabProps) {
  const { counts, insights } = data;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <FollowUpPanel counts={counts} quality={insights.quality} onReview={onReviewFollowUps} />
      <StatusSplitPanel counts={counts} />
      <TimelinePanel timeline={insights.timeline} />
      <VendorPanel vendors={insights.vendors} />
      <BreakdownPanels breakdowns={insights.breakdowns} total={counts.total} />
    </div>
  );
}
