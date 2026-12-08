import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { AppSidebar, AppTopbar } from '@/components/AppShell';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { APP_NAME } from '@/modules/registry';
import './globals.css';

const inter = Inter({ variable: '--font-sans', subsets: ['latin'] });
// Display face for headings and big numbers; Inter for everything else.
const display = Plus_Jakarta_Sans({ variable: '--font-display', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: 'Avaan operations workspace.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full text-sm">
        <TooltipProvider delayDuration={0}>
          <SidebarProvider>
            <AppSidebar />
            {/* min-w-0: wide tables scroll inside their own box instead of widening the page */}
            <SidebarInset className="app-glow min-w-0">
              <AppTopbar />
              {children}
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
