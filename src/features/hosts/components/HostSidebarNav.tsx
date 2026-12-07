"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Car,
  ChartLine,
  LayoutDashboard,
  MapPinned,
  MessagesSquare,
  Settings,
  Star,
  Wallet,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV = [
  { href: "/host", label: "Dashboard", icon: LayoutDashboard },
  { href: "/host/vehicles", label: "My cars", icon: Car },
  { href: "/host/trips", label: "Trips", icon: MapPinned },
  { href: "/host/messages", label: "Messages", icon: MessagesSquare },
  { href: "/host/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/host/earnings", label: "Earnings", icon: Wallet },
  { href: "/host/performance", label: "Performance", icon: ChartLine },
  { href: "/host/reviews", label: "Reviews", icon: Star },
  { href: "/host/settings", label: "Settings", icon: Settings },
] as const;

/** Main navigation of the host portal. Client component only to highlight the current page. */
export function HostSidebarNav() {
  const pathname = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {NAV.map(({ href, label, icon: Icon }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                asChild
                isActive={href === "/host" ? pathname === href : pathname.startsWith(href)}
                tooltip={label}
              >
                <Link href={href}>
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
