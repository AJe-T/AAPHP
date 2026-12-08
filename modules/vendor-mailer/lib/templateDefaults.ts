import type { EmailTemplate } from '@/modules/vendor-mailer/types/booking';

// ---- Default Templates ----

const today = () => new Date().toISOString();

const STATUS_TEMPLATES: EmailTemplate[] = [
  {
    id: 'status-in-transit',
    name: 'In Transit Follow-up',
    groupBy: 'docketStatus',
    subject: 'Follow-up: {{docketCount}} Shipments In Transit – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

We are writing to follow up on {{docketCount}} shipment(s) currently showing as "In Transit" that have crossed their estimated delivery timelines.

Please find the docket details below:

{{docketList}}

We request you to kindly provide an updated status on these shipments at the earliest, along with the revised estimated delivery dates.

Your prompt attention to this matter would be greatly appreciated.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'status-picked-from-sender',
    name: 'Picked from Sender Follow-up',
    groupBy: 'docketStatus',
    subject: 'Follow-up: {{docketCount}} Shipments Picked but Not Moving – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

We have {{docketCount}} shipment(s) that show "Picked from Sender" but have not progressed further. These shipments are delayed beyond their estimated delivery dates.

Docket Details:
{{docketList}}

Kindly update us on the current status and expected movement timeline for these shipments.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'status-out-for-delivery',
    name: 'Out for Delivery Follow-up',
    groupBy: 'docketStatus',
    subject: 'Urgent: {{docketCount}} Shipments Out for Delivery but Undelivered – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

The following {{docketCount}} shipment(s) have been marked "Out for Delivery" but remain undelivered past their estimated delivery dates.

{{docketList}}

Please provide an immediate update on the delivery status and any issues encountered.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'status-undelivered',
    name: 'Undelivered Follow-up',
    groupBy: 'docketStatus',
    subject: 'Action Required: {{docketCount}} Undelivered Shipments – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

We have {{docketCount}} shipment(s) marked as "Undelivered". These require urgent re-attempt or resolution.

{{docketList}}

Please arrange for immediate re-delivery attempts and share the reason for non-delivery along with updated ETAs.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'status-arrived-destination',
    name: 'Arrived at Destination Hub Follow-up',
    groupBy: 'docketStatus',
    subject: 'Follow-up: {{docketCount}} Shipments at Destination Hub – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

The following {{docketCount}} shipment(s) have arrived at the destination processing center/hub but are yet to be dispatched for delivery.

{{docketList}}

Kindly expedite the out-for-delivery process and share the expected delivery dates.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
];

const BUCKET_TEMPLATES: EmailTemplate[] = [
  {
    id: 'bucket-24h',
    name: '24h Delay Escalation',
    groupBy: 'delayBucket',
    subject: 'Escalation: {{docketCount}} Shipments Delayed by 24 Hours – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

We are escalating {{docketCount}} shipment(s) that are delayed by approximately 24 hours past their estimated delivery date.

{{docketList}}

Please prioritize these shipments and provide updated delivery timelines.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'bucket-48h',
    name: '48h Delay Escalation',
    groupBy: 'delayBucket',
    subject: 'Urgent Escalation: {{docketCount}} Shipments Delayed by 48 Hours – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

This is an urgent escalation for {{docketCount}} shipment(s) delayed by approximately 48 hours past the estimated delivery date.

{{docketList}}

We request an immediate investigation and action plan for these delayed shipments. Our customers are waiting.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'bucket-72h',
    name: '72h Delay Escalation',
    groupBy: 'delayBucket',
    subject: 'Critical: {{docketCount}} Shipments Delayed by 72 Hours – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

This is a CRITICAL escalation. {{docketCount}} shipment(s) are now delayed by approximately 72 hours.

{{docketList}}

This level of delay is unacceptable and is impacting our customer satisfaction. Please provide:
1. Root cause for the delay
2. Immediate action plan
3. Revised delivery dates

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
  {
    id: 'bucket-72plus',
    name: '72+ Hours Delay – Critical',
    groupBy: 'delayBucket',
    subject: 'CRITICAL ESCALATION: {{docketCount}} Shipments Delayed 72+ Hours – Avaan India',
    body: `Dear {{partnerName}} Team,

Greetings from Avaan India.

This is the HIGHEST PRIORITY escalation. {{docketCount}} shipment(s) have been delayed by MORE THAN 72 HOURS beyond their estimated delivery date.

{{docketList}}

These shipments require IMMEDIATE attention. We need:
1. Detailed root cause analysis
2. Immediate delivery commitment
3. Preventive measures to avoid future delays

Failure to respond within 24 hours will be escalated to senior management.

Best Regards,
Avaan India Operations Team`,
    updatedAt: today(),
  },
];

export const DEFAULT_TEMPLATES: EmailTemplate[] = [...STATUS_TEMPLATES, ...BUCKET_TEMPLATES];

/** Map of docket status → template id */
export const STATUS_TO_TEMPLATE: Record<string, string> = {
  'In Transit': 'status-in-transit',
  'Picked from sender': 'status-picked-from-sender',
  'Out for Delivery': 'status-out-for-delivery',
  'Undelivered': 'status-undelivered',
  'Arrived at Destination Processing Center/Hub': 'status-arrived-destination',
};

/** Map of delay bucket → template id */
export const BUCKET_TO_TEMPLATE: Record<string, string> = {
  '24h': 'bucket-24h',
  '48h': 'bucket-48h',
  '72h': 'bucket-72h',
  '72+': 'bucket-72plus',
};

