"use client";

import { Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { photoTips, stageNames } from "../models/inspectionGuide";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { CarPhotoGuide } from "./CarPhotoGuide";
import { StepActions } from "./StepActions";

/** The photo guide: how to walk around the car and photograph it, before the first photo. */
export function GuideStep({ wizard, eyebrow }: InspectionStepProps) {
  const names = stageNames[wizard.stage];
  return (
    <div className="flex flex-col gap-6">
      <WizardStepHeader
        eyebrow={eyebrow}
        title="How to photograph the car"
        description={`Your ${names.noun} photos are the record of the car's condition for you and the host. It takes about 3 minutes.`}
      />
      <Card className="py-0">
        <CardContent className="flex justify-center bg-muted/50 p-4">
          <CarPhotoGuide animate className="max-h-72" />
        </CardContent>
      </Card>
      <ol className="flex flex-col gap-3">
        {photoTips.map((tip, index) => (
          <li key={tip} className="flex gap-3 text-body-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption text-primary-soft-foreground">
              {index + 1}
            </span>
            <span>{tip}</span>
          </li>
        ))}
      </ol>
      <p className="flex gap-2 text-caption text-muted-foreground">
        <Lightbulb className="size-4 shrink-0" />
        You will photograph the outside, the inside, the trunk and the dashboard, then tell us about any damage.
      </p>
      <StepActions continueLabel="Start photos" onContinue={wizard.goNext} />
    </div>
  );
}
