import { Suspense } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { HostAccountMenu, HostAccountMenuButton } from "./HostAccountMenu";
import { HostSidebarNav } from "./HostSidebarNav";

/** Sidebar of the host portal: logo with a "Host" badge, the portal navigation and the host's account menu. */
export function HostSidebar() {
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
          <HostSidebarNav />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>
        <Suspense fallback={<HostAccountMenuButton />}>
          <HostAccountMenu />
        </Suspense>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function HostSidebarNavSkeleton() {
  return (
    <SidebarMenu className="gap-2 p-2">
      {Array.from({ length: 7 }, (_, index) => (
        <SidebarMenuItem key={index}>
          <Skeleton className="h-8 w-full" />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
