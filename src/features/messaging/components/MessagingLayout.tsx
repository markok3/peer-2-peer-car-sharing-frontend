"use client";

import { Suspense, type ReactNode } from "react";
import { useSelectedLayoutSegments } from "next/navigation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { InboxSection } from "../models/InboxSection";
import type { MessagingSide } from "../models/messagingSide";
import { ConversationList } from "./ConversationList";
import { ConversationListSkeleton } from "./MessagingSkeletons";

type MessagingLayoutProps = {
  side: MessagingSide;
  children: ReactNode;
  className?: string;
  /** Slot: rows of another kind listed with the chats under their own filter (the page adds support requests). */
  section?: InboxSection;
  /** Slot next to the inbox title (the page adds "Contact support"). */
  headerAction?: ReactNode;
};

/**
 * The inbox: conversations on the left, the open one on the right (one at a time on phones). The page may add
 * other rows (support requests) whose own pages open in the same right panel under a sub-path
 * (`<inbox>/support/<id>`). The real-time connection is kept by `MessagingLive`, which the surrounding layouts mount
 * on every page.
 */
export function MessagingLayout({ side, children, className, section, headerAction }: MessagingLayoutProps) {
  const segments = useSelectedLayoutSegments().filter((segment) => !segment.startsWith("__"));
  const open = segments.length > 0;
  const selectedId = segments.length === 1 ? segments[0] : null;
  return (
    <TooltipProvider>
      <div
        className={cn(
          "grid min-h-[28rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm md:grid-cols-[20rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]",
          className,
        )}
      >
        <aside className={cn("min-h-0 min-w-0 border-r", open ? "hidden md:block" : "block")}>
          {/* The list reads ?filter=, which is only known when the request comes in. */}
          <Suspense fallback={<ConversationListSkeleton />}>
            <ConversationList side={side} selectedId={selectedId} section={section} headerAction={headerAction} />
          </Suspense>
        </aside>
        <section className={cn("min-h-0 min-w-0", open ? "block" : "hidden md:block")}>{children}</section>
      </div>
    </TooltipProvider>
  );
}
