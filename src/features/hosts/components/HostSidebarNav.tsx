"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Car,
  ChartLine,
  LayoutDashboard,
  LifeBuoy,
  MapPinned,
  MessagesSquare,
  Scale,
  Settings,
  Star,
  Wallet,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useUnreadMessages } from "@/features/messaging";

const NAV = [
  { href: "/host", label: "Dashboard", icon: LayoutDashboard },
  { href: "/host/vehicles", label: "My cars", icon: Car },
  { href: "/host/trips", label: "Trips", icon: MapPinned },
  { href: "/host/messages", label: "Messages", icon: MessagesSquare },
  { href: "/host/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/host/earnings", label: "Earnings", icon: Wallet },
  { href: "/host/performance", label: "Performance", icon: ChartLine },
  { href: "/host/reviews", label: "Reviews", icon: Star },
  { href: "/host/resolution-centre", label: "Resolution centre", icon: Scale },
  { href: "/host/messages?filter=support", label: "Support", icon: LifeBuoy },
  { href: "/host/settings", label: "Settings", icon: Settings },
] as const;

type HostSidebarNavProps = {
  /** Slot on the Support item (Messages, Support filter): the page puts the support feature's unread badge here. */
  supportBadge?: ReactNode;
};

/** Main navigation of the host portal. Client component to highlight the current page and count unread messages. */
export function HostSidebarNav({ supportBadge }: HostSidebarNavProps) {
  const pathname = usePathname();
  const unreadMessages = useUnreadMessages();
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {NAV.map(({ href, label, icon: Icon }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                asChild
                isActive={href === "/host" ? pathname === href : !href.includes("?") && pathname.startsWith(href)}
                tooltip={label}
              >
                <Link href={href}>
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
              {href === "/host/messages" && unreadMessages > 0 && (
                <SidebarMenuBadge className="bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground">
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </SidebarMenuBadge>
              )}
              {label === "Support" && supportBadge}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
