"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { MessagingSide } from "../models/messagingSide";
import { ConversationList } from "./ConversationList";

type MessagingLayoutProps = {
  side: MessagingSide;
  children: ReactNode;
  className?: string;
};

/**
 * The inbox: conversations on the left, the open one on the right (one at a time on phones). The real-time
 * connection is kept by `MessagingLive`, which the surrounding layouts mount on every page.
 */
export function MessagingLayout({
  side,
  children,
  className,
}: MessagingLayoutProps) {
  const segment = useSelectedLayoutSegment();
  const selectedId = segment && !segment.startsWith("__") ? segment : null;
  return (
    <TooltipProvider>
      <div
        className={cn(
          "grid min-h-[28rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm md:grid-cols-[20rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]",
          className,
        )}
      >
        <aside
          className={cn(
            "min-h-0 min-w-0 border-r",
            selectedId ? "hidden md:block" : "block",
          )}
        >
          <ConversationList side={side} selectedId={selectedId} />
        </aside>
        <section
          className={cn("min-h-0 min-w-0", selectedId ? "block" : "hidden md:block")}
        >
          {children}
        </section>
      </div>
    </TooltipProvider>
  );
}
