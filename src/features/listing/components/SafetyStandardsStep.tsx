"use client";

import { Controller } from "react-hook-form";
import { ShieldCheck } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Card, CardContent } from "@/components/ui/card";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useSafetyStep } from "../hooks/useSubmitSteps";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

const standards = [
  {
    title: "Keep your car safe and roadworthy",
    description: "Valid registration and insurance, no open recalls, working lights, brakes and tires.",
  },
  {
    title: "Keep it clean",
    description: "Clean inside and out before every trip, with no smoke or pet smells.",
  },
  {
    title: "Keep fuel or charge at a fair level",
    description: "Hand over the car with at least a quarter tank or 25% charge.",
  },
  {
    title: "Be accurate",
    description: "Photos, features and the description match the car guests receive.",
  },
  {
    title: "Be reliable",
    description: "Honour the trips you accept and respond to guests quickly.",
  },
];

/** Step "Safety & quality standards": the host commits to them for this car (and accepts the host agreement once). */
export function SafetyStandardsStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useSafetyStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-8" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Safety & quality standards"
        description="Every host commits to these standards so that every trip is safe and every guest gets what they booked."
      />
      <Card>
        <CardContent>
          <ul className="space-y-5">
            {standards.map((standard) => (
              <li key={standard.title} className="flex gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{standard.title}</p>
                  <p className="text-sm text-muted-foreground">{standard.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <FieldGroup className="gap-3">
        <Controller
          name="standardsAccepted"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="standards-accepted">
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                  <Checkbox
                    id="standards-accepted"
                    name={field.name}
                    ref={field.ref}
                    aria-invalid={fieldState.invalid}
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                  <FieldContent>
                    <FieldTitle>I will keep this car to these standards</FieldTitle>
                    <FieldDescription>Listings that fall below them can be paused.</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {step.needsAgreement && (
          <Controller
            name="agreementAccepted"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="agreement-accepted">
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <Checkbox
                      id="agreement-accepted"
                      name={field.name}
                      ref={field.ref}
                      aria-invalid={fieldState.invalid}
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                    <FieldContent>
                      <FieldTitle>I accept the host agreement</FieldTitle>
                      <FieldDescription>
                        You share your car as an independent host, are responsible for it and follow local rules.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                </FieldLabel>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}
      </FieldGroup>
      <StepError message={step.error} />
      <WizardActions onBack={onBack} busy={step.busy} />
    </form>
  );
}
