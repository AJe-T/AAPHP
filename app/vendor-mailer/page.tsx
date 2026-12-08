import type { Metadata } from 'next';
import { VendorMailerDashboard } from '@/modules/vendor-mailer/components/VendorMailerDashboard';

export const metadata: Metadata = { title: 'Vendor Follow-up' };

export default function VendorMailerPage() {
  return <VendorMailerDashboard />;
}
