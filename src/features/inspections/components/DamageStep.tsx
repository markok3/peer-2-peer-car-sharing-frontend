"use client";

import { useRef } from "react";
import { Camera, Plus, Trash2, X } from "lucide-react";
import { Controller } from "react-hook-form";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useDamageStep } from "../hooks/useDamageStep";
import type { InspectionStepProps } from "../models/InspectionStepProps";
import { KnownDamageItem } from "./KnownDamageItem";
import { StepActions } from "./StepActions";
import { StepError } from "./StepError";

const answers = [
  { value: "no", label: "No damage", description: "Nothing besides what is already known." },
  { value: "yes", label: "I found damage", description: "Known damage that is still there, or something new." },
] as const;

type DamageStepView = ReturnType<typeof useDamageStep>;

/**
 * Step "Damage": the car's known damage (from earlier renters) to tick as still there, and new damage with photos and
 * a short note, or "No damage".
 */
export function DamageStep({ wizard, eyebrow }: InspectionStepProps) {
  const step = useDamageStep(wizard);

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
        {step.found && <KnownDamageChecklist step={step} />}
        {step.found && <NewDamageList step={step} />}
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

/** The car's known damage, each with a "Still there" checkbox. */
function KnownDamageChecklist({ step }: { step: DamageStepView }) {
  if (step.knownDamage === null) return <Skeleton className="h-24 w-full" />;
  if (step.knownDamage.length === 0) return null;
  return (
    <FieldSet>
      <FieldLegend variant="label">Known damage on this car</FieldLegend>
      <FieldDescription>Earlier renters reported these. Tick the ones that are still there.</FieldDescription>
      <div className="flex flex-col gap-3">
        {step.knownDamage.map((damage) => (
          <Field
            key={damage.id}
            orientation="horizontal"
            className="items-start rounded-lg border p-3 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-soft/40"
          >
            <Checkbox
              id={`still-there-${damage.id}`}
              checked={step.isStillThere(damage.id)}
              onCheckedChange={(checked) => step.toggleStillThere(damage.id, checked === true)}
              className="mt-0.5"
            />
            <FieldContent>
              <FieldLabel htmlFor={`still-there-${damage.id}`}>Still there</FieldLabel>
              <KnownDamageItem damage={damage} />
            </FieldContent>
          </Field>
        ))}
      </div>
    </FieldSet>
  );
}

/** New damage: one card per damage with its photos and note, and "Add new damage". */
function NewDamageList({ step }: { step: DamageStepView }) {
  return (
    <Controller
      name="newDamages"
      control={step.form.control}
      render={({ fieldState }) => (
        <FieldSet data-invalid={fieldState.invalid}>
          <FieldLegend variant="label">New damage</FieldLegend>
          <FieldDescription>Anything not listed above. Get close: up to 8 photos per damage.</FieldDescription>
          {step.newDamages.map((damage) => (
            <NewDamageCard key={damage.key} step={step} damage={damage} />
          ))}
          {step.canAddDamage && (
            <Button type="button" variant="outline" className="h-11 w-full" onClick={step.addDamage}>
              <Plus /> {step.newDamages.length ? "Add another damage" : "Add new damage"}
            </Button>
          )}
          <FieldError errors={[fieldState.error?.root ?? fieldState.error]} />
        </FieldSet>
      )}
    />
  );
}

function NewDamageCard({ step, damage }: { step: DamageStepView; damage: DamageStepView["newDamages"][number] }) {
  const input = useRef<HTMLInputElement>(null);
  const number = damage.index + 1;
  return (
    <Card className="gap-4 py-4">
      <CardHeader className="flex flex-row items-center justify-between px-4">
        <CardTitle className="text-label">Damage {number}</CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Remove damage ${number}`}
          onClick={() => step.removeDamage(damage.index)}
        >
          <Trash2 /> Remove
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4">
        <Controller
          name={`newDamages.${damage.index}.imageIds`}
          control={step.form.control}
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Photos</FieldLabel>
              {damage.photos.length > 0 && (
                <ul className="grid grid-cols-3 gap-2">
                  {damage.photos.map((photo, photoIndex) => (
                    <li key={photo.imageId} className="relative overflow-hidden rounded-md border">
                      <AspectRatio ratio={1} className="bg-muted">
                        {photo.url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                          <img
                            src={photo.url}
                            alt={`Damage ${number}, photo ${photoIndex + 1}`}
                            className="size-full object-cover"
                          />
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
                        aria-label={`Remove photo ${photoIndex + 1} of damage ${number}`}
                        onClick={() => step.removePhoto(damage.index, photo.imageId)}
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
                aria-label={`Photo of damage ${number}`}
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (files.length) void step.addPhotos(damage.index, files);
                }}
              />
              {damage.canAddPhotos && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  aria-invalid={fieldState.invalid}
                  disabled={step.uploading}
                  onClick={() => input.current?.click()}
                >
                  {step.uploading ? <Spinner /> : <Camera />}
                  {step.uploading ? "Uploading" : damage.photos.length ? "Add another photo" : "Take a photo"}
                </Button>
              )}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name={`newDamages.${damage.index}.description`}
          control={step.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`damage-note-${damage.index}`}>Short description (optional)</FieldLabel>
              <Textarea
                id={`damage-note-${damage.index}`}
                rows={2}
                placeholder="Scratch on the rear bumper, left side."
                aria-invalid={fieldState.invalid}
                {...field}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}
