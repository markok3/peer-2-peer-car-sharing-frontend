"use client";

import { useRef } from "react";
import { Camera, Check, RotateCcw } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type PhotoSpotTileProps = {
  title: string;
  tip: string;
  /** The photo taken so far: a URL, or null while Media processes it. Undefined when none was taken. */
  photo?: { url: string | null } | null;
  busy?: boolean;
  disabled?: boolean;
  /** Shown until a photo is taken: where to stand, or what to show. */
  illustration: React.ReactNode;
  onCapture: (file: File) => void;
  invalid?: boolean;
};

/**
 * One photo to take: the guide until it is taken, then the photo with "Retake". Opens the phone's back camera
 * (file input with `capture`); on a computer it opens the file picker.
 */
export function PhotoSpotTile({
  title,
  tip,
  photo,
  busy,
  disabled,
  illustration,
  onCapture,
  invalid,
}: PhotoSpotTileProps) {
  const input = useRef<HTMLInputElement>(null);
  const taken = Boolean(photo);

  return (
    <Card className={cn("gap-0 overflow-hidden py-0", invalid && !taken && "border-destructive")}>
      <AspectRatio ratio={4 / 3} className="relative bg-muted">
        {photo?.url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
          <img src={photo.url} alt={title} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center p-2 text-muted-foreground sm:p-4">{illustration}</div>
        )}
        {(busy || (taken && !photo?.url)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 text-label">
            <Spinner className="size-6" />
            {busy ? "Uploading" : "Processing"}
          </div>
        )}
        {taken && !busy && (
          <Badge variant="success" className="absolute top-2 left-2">
            <Check /> Done
          </Badge>
        )}
      </AspectRatio>
      <CardContent className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="flex flex-1 flex-col gap-1">
          <p className="text-label">{title}</p>
          <p className="text-caption text-muted-foreground">{tip}</p>
        </div>
        <Input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-label={`Photo: ${title}`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onCapture(file);
          }}
        />
        <Button
          type="button"
          variant={taken ? "outline" : "default"}
          className="h-11 w-full px-2"
          disabled={busy || disabled}
          onClick={() => input.current?.click()}
        >
          {taken ? <RotateCcw /> : <Camera />}
          {taken ? "Retake" : "Take photo"}
        </Button>
      </CardContent>
    </Card>
  );
}
