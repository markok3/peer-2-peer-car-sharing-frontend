import { Suspense, type ReactNode } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { HostAccountMenu, HostAccountMenuSkeleton } from "./HostAccountMenu";
import { HostSidebarNav } from "./HostSidebarNav";

type HostSidebarProps = {
  /** Slot on the navigation's Support item (the support feature's unread badge, filled by the portal layout). */
  supportBadge?: ReactNode;
};

/** Sidebar of the host portal: logo with a "Host" badge, the portal navigation and the host's account menu. */
export function HostSidebar({ supportBadge }: HostSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center gap-2 p-3">
        <BrandLogo tone="inverse" href="/host" className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
        <Badge variant="primary-soft" className="group-data-[collapsible=icon]:hidden">
          Host
        </Badge>
      </SidebarHeader>
      <SidebarContent>
        {/* The current path is only known at request time on dynamic pages (/host/vehicles/[carId]/...). */}
        <Suspense fallback={<HostSidebarNavSkeleton />}>
          <HostSidebarNav supportBadge={supportBadge} />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>
        <Suspense fallback={<HostAccountMenuSkeleton />}>
          <HostAccountMenu />
        </Suspense>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

/** Stand-in for the navigation: an icon and a label per item, like shadcn's SidebarMenuSkeleton with fixed widths. */
const navSkeletonWidths = ["w-24", "w-20", "w-14", "w-20", "w-16", "w-28", "w-16"];

function HostSidebarNavSkeleton() {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {navSkeletonWidths.map((width, index) => (
          <SidebarMenuItem key={index} className="flex h-8 items-center gap-2 px-2">
            <Skeleton className="size-4 shrink-0 rounded-md" />
            <Skeleton className={cn("h-4 group-data-[collapsible=icon]:hidden", width)} />
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
