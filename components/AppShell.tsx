'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { APP_MODULES, APP_NAME, findModule } from '@/modules/registry';

/** App-wide navigation: home + one entry per module. Collapses to icons (Ctrl+B). */
export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip={APP_NAME}>
              <Link href="/">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/60 font-heading font-bold text-primary-foreground shadow-md shadow-primary/25">
                  A
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="font-semibold">{APP_NAME}</span>
                  <span className="text-xs text-muted-foreground">Operations</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/'} tooltip="All modules">
                <Link href="/">
                  <LayoutGrid aria-hidden />
                  <span>All modules</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Modules</SidebarGroupLabel>
          <SidebarMenu>
            {APP_MODULES.map((m) => (
              <SidebarMenuItem key={m.id}>
                <SidebarMenuButton asChild isActive={findModule(pathname)?.id === m.id} tooltip={m.title}>
                  <Link href={m.href}>
                    <m.icon aria-hidden />
                    <span>{m.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

/** Top bar: sidebar toggle + where you are. */
export function AppTopbar() {
  const current = findModule(usePathname());

  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur">
      <SidebarTrigger aria-label="Toggle sidebar" />
      <span aria-hidden className="h-4 w-px bg-border" />
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          {APP_NAME}
        </Link>
        {current && (
          <>
            <span aria-hidden>/</span>
            <span aria-current="page" className="truncate font-medium text-foreground">
              {current.title}
            </span>
          </>
        )}
      </nav>
    </header>
  );
}
