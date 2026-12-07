"use client";

import { Badge } from "@/components/ui/badge";
import { SidebarMenuBadge } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useSupportUnread } from "../hooks/useSupportUnread";

const label = (count: number) => `${count} support ${count === 1 ? "reply" : "replies"} to read`;

/** Requests with an unread reply from support, for a menu item; nothing when there are none. */
export function SupportUnreadBadge({ className }: { className?: string }) {
  const unread = useSupportUnread();
  if (unread === 0) {
    return null;
  }
  return (
    <Badge className={cn("min-w-5 px-1.5 tabular-nums", className)} aria-label={label(unread)}>
      {unread > 99 ? "99+" : unread}
    </Badge>
  );
}

/** The same count as a sidebar menu badge (host portal). */
export function SupportUnreadSidebarBadge() {
  const unread = useSupportUnread();
  if (unread === 0) {
    return null;
  }
  return (
    <SidebarMenuBadge
      aria-label={label(unread)}
      className="bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground"
    >
      {unread > 99 ? "99+" : unread}
    </SidebarMenuBadge>
  );
}
