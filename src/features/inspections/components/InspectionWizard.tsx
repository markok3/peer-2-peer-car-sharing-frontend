"use client";

import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import type { LatLng } from "@/lib/geo";
import { useInspectionWizard } from "../hooks/useInspectionWizard";
import { stageNames } from "../models/inspectionGuide";
import type { InspectionStage } from "../models/TripInspection";
import { DamageStep } from "./DamageStep";
import { DashboardStep } from "./DashboardStep";
import { GuideStep } from "./GuideStep";
import { InspectionWizardSkeleton } from "./InspectionWizardSkeleton";
import { ParkingSpotStep } from "./ParkingSpotStep";
import { PhotoSpotsStep } from "./PhotoSpotsStep";
import { ReviewStep } from "./ReviewStep";

type InspectionWizardProps = {
  bookingId: string;
  stage: InspectionStage;
  /** The trip above the steps (car and dates), from the page that shows the wizard. */
  header?: React.ReactNode;
  /** Delivered trips: where the host brought the car; the "where you left it" map starts here. */
  deliveryPoint?: LatLng | null;
  /** Starts the trip after the check-in, or ends it after the check-out. */
  onFinished: () => Promise<unknown>;
  /** Shown when the inspection cannot be opened (a link back to the trip). */
  backLink?: React.ReactNode;
};

/**
 * The guided check-in (pick-up) or check-out (return), phone first: a photo guide, the outside, the inside, the
 * dashboard, damage, where the car was left (check-out of a delivered trip), and a review that finishes it and starts or ends the trip. One screen per step with the main
 * button at the bottom of the screen; progress is saved as the renter goes.
 */
export function InspectionWizard({
  bookingId,
  stage,
  header,
  deliveryPoint = null,
  onFinished,
  backLink,
}: InspectionWizardProps) {
  const wizard = useInspectionWizard(bookingId, stage);
  const names = stageNames[stage];

  if (wizard.openError) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Alert variant="error">
          <CircleAlert />
          <AlertTitle>The {names.noun} can&apos;t be opened</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{wizard.openError}</span>
            {backLink}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!wizard.ready) {
    return <InspectionWizardSkeleton />;
  }

  const eyebrow = `${names.title} · step ${wizard.stepNumber} of ${wizard.stepCount}`;
  const props = { wizard, eyebrow };
  return (
    <div className="flex flex-col gap-6 pb-28 sm:pb-0">
      {header}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-caption text-muted-foreground">
          <span>{wizard.current.title}</span>
          <span>{wizard.progress}%</span>
        </div>
        <Progress value={wizard.progress} aria-label={`${names.title} progress`} />
      </div>
      {wizard.current.id === "guide" && <GuideStep {...props} />}
      {wizard.current.id === "exterior" && <PhotoSpotsStep key="exterior" {...props} part="exterior" />}
      {wizard.current.id === "interior" && <PhotoSpotsStep key="interior" {...props} part="interior" />}
      {wizard.current.id === "dashboard" && <DashboardStep {...props} />}
      {wizard.current.id === "damage" && <DamageStep {...props} />}
      {wizard.current.id === "parking" && <ParkingSpotStep {...props} deliveryPoint={deliveryPoint} />}
      {wizard.current.id === "review" && <ReviewStep {...props} onFinished={onFinished} />}
    </div>
  );
}
