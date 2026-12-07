"use client";

import { Gauge } from "lucide-react";
import { Controller } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useDashboardStep } from "../hooks/useDashboardStep";
import { dashboardSpot, fuelLabel, fuelMarks } from "../models/inspectionGuide";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { PhotoSpotTile } from "./PhotoSpotTile";
import { StepActions } from "./StepActions";
import { StepError } from "./StepError";

/** Step "Dashboard": a photo of the lit dashboard, the odometer reading and the fuel level. */
export function DashboardStep({ wizard, eyebrow }: InspectionStepProps) {
  const step = useDashboardStep(wizard);

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Photograph the dashboard"
        description="Switch the ignition on so the odometer and the fuel gauge light up, then take the photo and copy the readings."
      />
      <StepError message={wizard.errorMessage} />
      <FieldGroup>
        <Controller
          name="imageId"
          control={step.form.control}
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <PhotoSpotTile
                title={dashboardSpot.title}
                tip={dashboardSpot.tip}
                photo={step.imageId ? { url: wizard.camera.urlOf(step.imageId) } : null}
                busy={wizard.camera.isBusy("DASHBOARD")}
                invalid={fieldState.invalid}
                illustration={<Gauge className="size-16" strokeWidth={1.25} />}
                onCapture={step.takePhoto}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="odometerKm"
          control={step.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="odometer">Odometer</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="odometer"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 84210"
                  aria-invalid={fieldState.invalid}
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={field.value ?? ""}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "");
                    field.onChange(digits === "" ? undefined : Number(digits));
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>km</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {step.minimumKm !== null && (
                <FieldDescription>At pick-up it showed {step.minimumKm.toLocaleString()} km.</FieldDescription>
              )}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="fuelLevelEighths"
          control={step.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-baseline justify-between">
                <FieldLabel htmlFor="fuel-level">Fuel level</FieldLabel>
                <span className="text-label text-primary">{fuelLabel(field.value)}</span>
              </div>
              <Slider
                id="fuel-level"
                min={0}
                max={8}
                step={1}
                value={[field.value]}
                onValueChange={([value]) => field.onChange(value)}
                aria-invalid={fieldState.invalid}
                className="py-3"
              />
              <div className="flex justify-between text-caption text-muted-foreground" aria-hidden>
                {fuelMarks.map((mark) => (
                  <span key={mark.eighths}>{mark.label}</span>
                ))}
              </div>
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
