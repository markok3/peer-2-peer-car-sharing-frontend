"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useUnreadMessages } from "../hooks/useUnreadMessages";

/** The number of unread messages (99+ above that), or nothing when all are read. For a menu item. */
export function UnreadMessagesBadge({ className }: { className?: string }) {
  const unread = useUnreadMessages();
  if (unread === 0) {
    return null;
  }
  return (
    <Badge className={cn("min-w-5 px-1.5 tabular-nums", className)} aria-label={`${unread} unread messages`}>
      {unread > 99 ? "99+" : unread}
    </Badge>
  );
}

/** A small dot when there are unread messages, for a button that opens a menu. */
export function UnreadMessagesDot({ className }: { className?: string }) {
  const unread = useUnreadMessages();
  if (unread === 0) {
    return null;
  }
  return (
    <span
      className={cn("absolute top-0.5 right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-background", className)}
      aria-label="You have unread messages"
      role="status"
    />
  );
}
