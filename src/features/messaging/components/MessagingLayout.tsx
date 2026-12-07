"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useRealtimeMessaging } from "../hooks/useRealtimeMessaging";
import type { MessagingSide } from "../models/messagingSide";
import { ConversationList } from "./ConversationList";

type MessagingLayoutProps = {
  side: MessagingSide;
  children: ReactNode;
  className?: string;
};

/**
 * The inbox: conversations on the left, the open one on the right (one at a time on phones). Keeps the real-time
 * connection open while any inbox page is shown.
 */
export function MessagingLayout({
  side,
  children,
  className,
}: MessagingLayoutProps) {
  useRealtimeMessaging();
  const segment = useSelectedLayoutSegment();
  const selectedId = segment && !segment.startsWith("__") ? segment : null;
  return (
    <TooltipProvider>
      <div
        className={cn(
          "grid min-h-[28rem] overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm md:grid-cols-[20rem_1fr] lg:grid-cols-[22rem_1fr]",
          className,
        )}
      >
        <aside
          className={cn(
            "min-h-0 border-r",
            selectedId ? "hidden md:block" : "block",
          )}
        >
          <ConversationList side={side} selectedId={selectedId} />
        </aside>
        <section
          className={cn("min-h-0", selectedId ? "block" : "hidden md:block")}
        >
          {children}
        </section>
      </div>
    </TooltipProvider>
  );
}
