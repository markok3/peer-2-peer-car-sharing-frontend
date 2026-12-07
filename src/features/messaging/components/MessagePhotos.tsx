"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { MessagePhoto } from "../models/MessagePhoto";

type MessagePhotosProps = {
  photos: MessagePhoto[];
  /** Who sent them, for the alt text ("Photo from Ana P."). */
  senderName: string;
  mine: boolean;
};

/**
 * The photos of a message: one shown at its own shape, several in two square columns. A photo still being processed
 * is a placeholder, a refused one says so. Clicking a photo opens the large version.
 */
export function MessagePhotos({ photos, senderName, mine }: MessagePhotosProps) {
  const [opened, setOpened] = useState<MessagePhoto | null>(null);
  const single = photos.length === 1;
  return (
    <>
      <div className={cn("grid gap-1", single ? "w-64 max-w-full" : "w-64 max-w-full grid-cols-2 sm:w-72")}>
        {photos.map((photo, index) => {
          const label = `Photo ${index + 1} from ${senderName}`;
          const shape = single && photo.width > 0 && photo.height > 0
            ? { aspectRatio: `${photo.width} / ${photo.height}` }
            : undefined;
          return (
            <div
              key={photo.imageId}
              className={cn(
                "overflow-hidden rounded-xl bg-muted",
                single ? "max-h-80" : "aspect-square",
                single && !shape && "aspect-[4/3]",
                mine ? "rounded-br-md" : "rounded-bl-md",
              )}
              style={shape}
            >
              {photo.status === "READY" && photo.smallUrl ? (
                <button
                  type="button"
                  className="size-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => setOpened(photo)}
                  aria-label={`Open ${label.toLowerCase()}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Media's resized variants */}
                  <img src={photo.smallUrl} alt={label} loading="lazy" className="size-full object-cover" />
                </button>
              ) : photo.status === "REJECTED" ? (
                <div className="flex size-full min-h-24 flex-col items-center justify-center gap-1 p-2 text-center text-caption text-muted-foreground">
                  <ImageOff className="size-5" aria-hidden />
                  <span>This photo couldn&apos;t be processed</span>
                </div>
              ) : (
                <Skeleton className="size-full min-h-24 rounded-none" aria-label="Photo is being processed" />
              )}
            </div>
          );
        })}
      </div>
      <Dialog open={opened !== null} onOpenChange={(open) => !open && setOpened(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] p-2 sm:max-w-4xl">
          <DialogTitle className="sr-only">Photo from {senderName}</DialogTitle>
          <DialogDescription className="sr-only">The photo at full size.</DialogDescription>
          {opened && (
            // eslint-disable-next-line @next/next/no-img-element -- Media's resized variants
            <img
              src={opened.largeUrl ?? opened.mediumUrl ?? opened.smallUrl ?? ""}
              alt={`Photo from ${senderName}`}
              className="max-h-[85dvh] w-full rounded-md object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
