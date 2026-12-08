import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { HostSidebar } from "@/features/hosts/server";
import { MessagingLive } from "@/features/messaging";
import { Suspense } from "react";
import { HostRestrictionStrip } from "@/components/layout/HostRestrictionStrip";
import { SupportUnreadSidebarBadge } from "@/features/support";

/**
 * The host portal: its own layout with a sidebar, separate from the renter site. Every page under it needs a host
 * login; src/proxy.ts sends anyone else to /host/login. `MessagingLive` keeps the chat connection open on every page,
 * so a booking's new conversation and new messages arrive wherever the host is.
 */
export default function HostPortalLayout({ children }: LayoutProps<"/host">) {
  return (
    <SidebarProvider className="mode-host">
      <MessagingLive side="host" />
      <HostSidebar supportBadge={<SupportUnreadSidebarBadge />} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <span className="text-sm font-medium text-muted-foreground">Host portal</span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={null}>
            <HostRestrictionStrip />
          </Suspense>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
