"use client";

import { Controller } from "react-hook-form";
import { LocateFixed, MapPin, SquareParking } from "lucide-react";
import { LocationPinPicker } from "@/components/location/LocationPinPicker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import type { LatLng } from "@/lib/geo";
import { useParkingSpotStep } from "../hooks/useParkingSpotStep";
import { parkingPhotoSpot } from "../models/inspectionGuide";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { PhotoSpotTile } from "./PhotoSpotTile";
import { StepActions } from "./StepActions";
import { StepError } from "./StepError";

/**
 * Step "Where you left it" (check-out of a delivered trip): the pin where the car is parked, a note for the host and
 * a photo of the spot. At an airport the photo is required, so the host finds the car in the car park.
 */
export function ParkingSpotStep({ wizard, eyebrow, deliveryPoint }: InspectionStepProps & { deliveryPoint: LatLng | null }) {
  const step = useParkingSpotStep(wizard, deliveryPoint);

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Where did you leave the car?"
        description="The host collects it there. Put the pin on the car and tell them how to find it."
      />
      <StepError message={wizard.errorMessage} />
      <FieldGroup>
        <Controller
          name="point"
          control={step.form.control}
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldTitle>Is the pin on the car?</FieldTitle>
              {step.point && step.hasMap ? (
                <>
                  <FieldDescription>Drag the map so the pin marks where the car is parked.</FieldDescription>
                  <LocationPinPicker value={step.point} onChange={step.movePin} label="Where you left the car" />
                </>
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <FieldDescription>
                    {step.point
                      ? "Your phone's position is saved as the spot."
                      : "Stand next to the car and share your location, or find the spot on the map."}
                  </FieldDescription>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={step.locate} disabled={step.locating}>
                      {step.locating ? <Spinner /> : <LocateFixed />}
                      Use my location
                    </Button>
                    {step.hasMap && !step.point && (
                      <Button type="button" variant="ghost" size="sm" onClick={step.startHere}>
                        <MapPin /> Find it on the map
                      </Button>
                    )}
                  </div>
                </div>
              )}
              {step.locationMessage && <FieldDescription>{step.locationMessage}</FieldDescription>}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="imageId"
          control={step.form.control}
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{step.photoRequired ? "Photo of the spot" : "Photo of the spot (optional)"}</FieldLabel>
              <PhotoSpotTile
                title={parkingPhotoSpot.title}
                tip={parkingPhotoSpot.tip}
                photo={step.imageId ? { url: wizard.camera.urlOf(step.imageId) } : null}
                busy={wizard.camera.isBusy("PARKING")}
                invalid={fieldState.invalid}
                illustration={<SquareParking className="size-16" strokeWidth={1.25} />}
                onCapture={step.takePhoto}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="note"
          control={step.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="parking-note">Note for the host (optional)</FieldLabel>
              <Textarea
                {...field}
                id="parking-note"
                rows={3}
                maxLength={500}
                placeholder={
                  step.photoRequired
                    ? "Car park P1, level 0, space 42. The key is in the lockbox."
                    : "In front of the building, next to the blue gate."
                }
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      <StepActions
        onBack={wizard.goBack}
        busy={step.form.formState.isSubmitting}
        disabled={wizard.camera.busy}
        continueLabel="Save and continue"
      />
    </form>
  );
}
