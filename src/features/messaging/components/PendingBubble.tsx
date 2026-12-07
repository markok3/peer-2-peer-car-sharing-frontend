import { Clock, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PendingMessage } from "../models/Message";

type PendingBubbleProps = {
  pending: PendingMessage;
  onRetry: () => void;
  onDiscard: () => void;
};

/** My message on its way (photos as local previews): faded with a clock, or with Retry and Discard if it failed. */
export function PendingBubble({ pending, onRetry, onDiscard }: PendingBubbleProps) {
  return (
    <div className="mt-1 flex min-w-0 flex-col items-end gap-1">
      {pending.photos.length > 0 && (
        <div
          className={cn(
            "grid w-64 max-w-[85%] gap-1",
            pending.photos.length > 1 && "grid-cols-2 sm:w-72",
            pending.failed ? "opacity-60" : "opacity-75",
          )}
        >
          {pending.photos.map((photo, index) => (
            <div key={photo.imageId} className="aspect-square overflow-hidden rounded-xl rounded-br-md bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview (blob URL) */}
              <img src={photo.previewUrl} alt={`Photo ${index + 1} being sent`} className="size-full object-cover" />
            </div>
          ))}
        </div>
      )}
      {pending.text.length > 0 && (
        <div
          className={cn(
            "max-w-[85%] min-w-0 rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-body-sm whitespace-pre-wrap wrap-anywhere text-primary-foreground sm:max-w-[70%]",
            pending.failed ? "opacity-60" : "opacity-75",
          )}
        >
          {pending.text}
        </div>
      )}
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
