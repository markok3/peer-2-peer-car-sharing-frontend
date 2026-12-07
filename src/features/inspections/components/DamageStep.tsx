"use client";

import { useRef } from "react";
import { Camera, X } from "lucide-react";
import { Controller } from "react-hook-form";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useDamageStep } from "../hooks/useDamageStep";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { StepActions } from "./StepActions";
import { StepError } from "./StepError";

const answers = [
  { value: "no", label: "No damage", description: "The car looks the same as in its photos." },
  { value: "yes", label: "I found damage", description: "Scratches, dents, cracks, stains, anything broken." },
] as const;

/** Step "Damage": report damage that is already there, with photos and a short note, or say there is none. */
export function DamageStep({ wizard, eyebrow }: InspectionStepProps) {
  const step = useDamageStep(wizard);
  const input = useRef<HTMLInputElement>(null);

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Any damage?"
        description={
          wizard.stage === "CHECK_IN"
            ? "Report damage that is already there before you drive, so you are not held responsible for it."
            : "Report any damage now, before you return the car."
        }
      />
      <StepError message={wizard.errorMessage} />
      <FieldGroup>
        <Controller
          name="damageFound"
          control={step.form.control}
          render={({ field, fieldState }) => (
            <FieldSet data-invalid={fieldState.invalid}>
              <FieldLegend variant="label">Did you find any damage?</FieldLegend>
              <RadioGroup
                name={field.name}
                value={field.value ?? ""}
                onValueChange={field.onChange}
                aria-invalid={fieldState.invalid}
              >
                {answers.map((answer) => (
                  <FieldLabel key={answer.value} htmlFor={`damage-${answer.value}`}>
                    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                      <FieldContent>
                        <FieldTitle>{answer.label}</FieldTitle>
                        <FieldDescription>{answer.description}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        value={answer.value}
                        id={`damage-${answer.value}`}
                        aria-invalid={fieldState.invalid}
                      />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <FieldError errors={[fieldState.error]} />
            </FieldSet>
          )}
        />
        {step.found && (
          <>
            <Controller
              name="imageIds"
              control={step.form.control}
              render={({ fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Photos of the damage</FieldLabel>
                  <FieldDescription>Get close. Up to 8 photos.</FieldDescription>
                  {step.photos.length > 0 && (
                    <ul className="grid grid-cols-3 gap-2">
                      {step.photos.map((photo, index) => (
                        <li key={photo.imageId} className="relative overflow-hidden rounded-md border">
                          <AspectRatio ratio={1} className="bg-muted">
                            {photo.url ? (
                              // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                              <img src={photo.url} alt={`Damage ${index + 1}`} className="size-full object-cover" />
                            ) : (
                              <div className="flex size-full items-center justify-center">
                                <Spinner />
                              </div>
                            )}
                          </AspectRatio>
                          <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            className="absolute top-1 right-1 size-7"
                            aria-label={`Remove damage photo ${index + 1}`}
                            onClick={() => step.removePhoto(photo.imageId)}
                          >
                            <X />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Input
                    ref={input}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    className="sr-only"
                    tabIndex={-1}
                    aria-label="Photo of the damage"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      event.target.value = "";
                      if (files.length) void step.addPhotos(files);
                    }}
                  />
                  {step.canAddMore && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 w-full"
                      aria-invalid={fieldState.invalid}
                      disabled={step.uploading}
                      onClick={() => input.current?.click()}
                    >
                      {step.uploading ? <Spinner /> : <Camera />}
                      {step.uploading ? "Uploading" : step.photos.length ? "Add another photo" : "Take a photo"}
                    </Button>
                  )}
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="description"
              control={step.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="damage-note">Short description (optional)</FieldLabel>
                  <Textarea
                    id="damage-note"
                    rows={3}
                    placeholder="Scratch on the rear bumper, left side."
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldDescription>Up to 500 characters.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </>
        )}
      </FieldGroup>
      <StepActions
        onBack={wizard.goBack}
        busy={step.form.formState.isSubmitting}
        disabled={step.uploading}
        continueLabel="Save and continue"
      />
    </form>
  );
}
