"use client";

import { Armchair } from "lucide-react";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { usePhotoSpotsStep } from "../hooks/usePhotoSpotsStep";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { CarPhotoGuide } from "./CarPhotoGuide";
import { PhotoSpotTile } from "./PhotoSpotTile";
import { StepActions } from "./StepActions";
import { StepError } from "./StepError";

type PhotoSpotsStepProps = InspectionStepProps & { part: "exterior" | "interior" };

/** Steps "Outside" (four sides) and "Inside" (front and back seats): one tile per photo, taken with the camera. */
export function PhotoSpotsStep({ wizard, eyebrow, part }: PhotoSpotsStepProps) {
  const step = usePhotoSpotsStep(wizard, part);
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        step.submit();
      }}
    >
      <WizardStepHeader
        eyebrow={eyebrow}
        title={part === "exterior" ? "Photograph the outside" : "Photograph the inside"}
        description={
          part === "exterior"
            ? "Walk around the car and take one photo of each side. The pink line shows the side, the dot where to stand."
            : "Open the doors and take one photo of the front seats and one of the back seats."
        }
      />
      <StepError message={step.missingMessage ?? wizard.errorMessage} />
      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        {step.spots.map((spot) => (
          <PhotoSpotTile
            key={spot.slot}
            title={spot.title}
            tip={spot.tip}
            photo={spot.photo}
            busy={spot.busy}
            invalid={step.showMissing}
            illustration={
              part === "exterior" ? (
                <CarPhotoGuide slot={spot.slot} className="max-h-40" />
              ) : (
                <Armchair className="size-16" strokeWidth={1.25} />
              )
            }
            onCapture={(file) => step.take(spot.slot, file)}
          />
        ))}
      </div>
      <StepActions onBack={wizard.goBack} busy={wizard.saving && !wizard.camera.busy} disabled={wizard.camera.busy} />
    </form>
  );
}
