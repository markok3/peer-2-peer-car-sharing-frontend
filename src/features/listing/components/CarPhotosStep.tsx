"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useCarPhotosStep } from "../hooks/useListingSteps";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

/**
 * Step "Car photos": upload several photos at once, then order them; the first photo is the cover guests see in
 * search. Photos show a spinner until Media has processed them.
 */
export function CarPhotosStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useCarPhotosStep();
  const fileInput = useRef<HTMLInputElement>(null);

  const picker = (
    <>
      <Input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        aria-label="Choose car photos"
        onChange={async (event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) await step.add(files).catch(() => undefined);
        }}
      />
      <Button type="button" variant="outline" disabled={step.busy} onClick={() => fileInput.current?.click()}>
        {step.uploading ? <Spinner /> : <ImagePlus />}
        {step.uploading ? "Uploading" : "Add photos"}
      </Button>
    </>
  );

  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        step.submit(onContinue);
      }}
    >
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Add photos of your car"
        description="Great photos get more bookings. Shoot in daylight, show the front, back, sides and the interior. The first photo is your cover."
      />
      {step.tiles.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImagePlus />
            </EmptyMedia>
            <EmptyTitle>No photos yet</EmptyTitle>
            <EmptyDescription>Add up to 20 JPEG, PNG or WebP photos. Landscape works best.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>{picker}</EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-4">
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {step.tiles.map((tile, index) => (
              <li key={tile.imageId} className="overflow-hidden rounded-lg border bg-card">
                <AspectRatio ratio={4 / 3} className="relative bg-muted">
                  {tile.url && (
                    // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                    <img src={tile.url} alt={`Car photo ${index + 1}`} className="size-full object-cover" />
                  )}
                  {tile.processing && (
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/60 text-sm">
                      <Spinner />
                      Processing
                    </div>
                  )}
                  {index === 0 && (
                    <Badge variant="overlay" className="absolute top-2 left-2">
                      Cover
                    </Badge>
                  )}
                </AspectRatio>
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Move earlier"
                      disabled={step.busy || index === 0}
                      onClick={() => step.move(tile.imageId, -1)?.catch(() => undefined)}
                    >
                      <ArrowLeft />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Move later"
                      disabled={step.busy || index === step.tiles.length - 1}
                      onClick={() => step.move(tile.imageId, 1)?.catch(() => undefined)}
                    >
                      <ArrowRight />
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove photo"
                    disabled={step.busy}
                    onClick={() => step.remove(tile.imageId).catch(() => undefined)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            {picker}
            <span className="text-sm text-muted-foreground">{step.tiles.length} of 20 photos</span>
          </div>
        </div>
      )}
      {step.rejected.length > 0 && (
        <Alert variant="warning">
          <AlertTitle>Some photos were not accepted</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {step.rejected.map((reason, index) => (
                <li key={index}>{reason}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {step.missingPhotos && (
        <Alert variant="error">
          <AlertDescription>{step.missingPhotos}</AlertDescription>
        </Alert>
      )}
      <StepError message={step.error} />
      <WizardActions onBack={onBack} continueLabel="Continue" busy={step.busy} />
    </form>
  );
}
