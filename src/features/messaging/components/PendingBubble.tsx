import { Clock, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PendingMessage } from "../models/Message";

type PendingBubbleProps = {
  pending: PendingMessage;
  onRetry: () => void;
  onDiscard: () => void;
};

/** My message on its way: faded with a clock, or with Retry and Discard if it couldn't be sent. */
export function PendingBubble({ pending, onRetry, onDiscard }: PendingBubbleProps) {
  return (
    <div className="mt-1 flex flex-col items-end">
      <div
        className={cn(
          "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-body-sm break-words whitespace-pre-wrap text-primary-foreground sm:max-w-[70%]",
          pending.failed ? "opacity-60" : "opacity-75",
        )}
      >
        {pending.text}
      </div>
      {pending.failed ? (
        <div className="mt-1 flex items-center gap-1 text-caption text-destructive">
          <span>Not sent.</span>
          <Button variant="ghost" size="xs" onClick={onRetry}>
            <RotateCw /> Retry
          </Button>
          <Button variant="ghost" size="xs" onClick={onDiscard}>
            <X /> Discard
          </Button>
        </div>
      ) : (
        <div className="mt-0.5 flex items-center gap-1 px-1 text-caption text-muted-foreground">
          <Clock className="size-3.5" aria-hidden />
          <span>Sending</span>
        </div>
      )}
    </div>
  );
}
