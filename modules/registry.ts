import { Truck, type LucideIcon } from 'lucide-react';

export const APP_NAME = 'Avaan System';

export type AppModule = {
  id: string;
  title: string;
  description: string;
  href: string; // route under app/
  icon: LucideIcon;
};

/**
 * Every module of Avaan System. The sidebar and the home page both read this list,
 * so adding a module = add its folder under modules/, its route under app/, and one entry here.
 */
export const APP_MODULES: AppModule[] = [
  {
    id: 'vendor-mailer',
    title: 'Vendor Follow-up',
    description: 'Upload a booking sheet, spot undelivered and pickup-not-scheduled bookings.',
    href: '/vendor-mailer',
    icon: Truck,
  },
];

export function findModule(pathname: string): AppModule | undefined {
  return APP_MODULES.find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`));
}
