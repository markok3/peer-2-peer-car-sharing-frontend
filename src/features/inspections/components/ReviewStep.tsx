"use client";

import { CircleCheck, Pencil } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useReviewStep } from "../hooks/useReviewStep";
import { stageNames } from "../models/inspectionGuide";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { InspectionDetails } from "./InspectionDetails";
import { StepError } from "./StepError";

type ReviewStepProps = InspectionStepProps & {
  /** Starts the trip (check-in) or ends it (check-out), once the inspection is complete. */
  onFinished: () => Promise<unknown>;
};

/** Review: everything at a glance, then finish and start (or end) the trip, after a last confirmation. */
export function ReviewStep({ wizard, eyebrow, onFinished }: ReviewStepProps) {
  const step = useReviewStep(wizard, onFinished);
  const names = stageNames[wizard.stage];
  const checkIn = wizard.stage === "CHECK_IN";
  if (!wizard.inspection) return null;

  const finishButton = (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="lg" className="h-12 w-full sm:h-10 sm:w-auto" disabled={step.busy}>
          {step.busy && <Spinner />}
          {wizard.inspection.status === "COMPLETED" ? (checkIn ? "Start trip" : "End trip") : names.finish}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {checkIn ? "Have you got the car and the keys?" : "Have you returned the car and the keys?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {checkIn
              ? "Your check-in is saved and can't be changed afterwards. The trip starts and the host can see your photos."
              : "Your check-out is saved and can't be changed afterwards. The trip ends and the host can see your photos."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction onClick={step.finish}>{checkIn ? "Start trip" : "End trip"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return (
    <div className="flex flex-col gap-6">
      <WizardStepHeader
        eyebrow={eyebrow}
        title={`Review your ${names.noun}`}
        description="Check that the photos are clear and the readings are right. You can still go back and change a step."
      />
      <StepError message={step.errorMessage} />
      {step.missing.length > 0 ? (
        <Alert variant="warning">
          <AlertTitle>Some steps are not done yet</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>Still missing: {step.missing.join(", ")}.</span>
            <Button type="button" variant="outline" size="sm" onClick={step.goToFirstMissing}>
              <Pencil /> Finish them
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="success">
          <CircleCheck />
          <AlertDescription>Every step is done.</AlertDescription>
        </Alert>
      )}
      <InspectionDetails inspection={wizard.inspection} urlOf={wizard.camera.urlOf} onEdit={wizard.goTo} />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-4 backdrop-blur sm:static sm:border-t sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0 sm:backdrop-blur-none">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Button type="button" variant="ghost" className="h-12 sm:h-10" onClick={wizard.goBack} disabled={step.busy}>
            Back
          </Button>
          <div className="flex-1 sm:ml-auto sm:flex-none">{finishButton}</div>
        </div>
      </div>
    </div>
  );
}
