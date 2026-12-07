"use client";

import { Controller } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useMonthlyTripsStep } from "../hooks/useListingSteps";
import { monthlySharingLabels, type MonthlySharingTarget } from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

/** Step "Monthly trips" (optional): how many days a month the host wants to share the car. */
export function MonthlyTripsStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useMonthlyTripsStep(onContinue);
  return (
    <form className="space-y-10" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="How often do you want to share your car?"
        description="Hosts who share more days a month get more trips. You stay in control of your calendar."
      />
      <Controller
        name="target"
        control={step.form.control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <RadioGroup
              name={field.name}
              className="grid gap-3"
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(value as MonthlySharingTarget)}
              aria-invalid={fieldState.invalid}
            >
              {(Object.keys(monthlySharingLabels) as MonthlySharingTarget[]).map((target) => (
                <FieldLabel key={target} htmlFor={`target-${target}`}>
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldTitle>{monthlySharingLabels[target].title}</FieldTitle>
                      <FieldDescription>{monthlySharingLabels[target].description}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem id={`target-${target}`} value={target} aria-invalid={fieldState.invalid} />
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />
      <StepError message={step.error?.message} />
      <WizardActions onBack={onBack} busy={step.busy} onSkip={onContinue} />
    </form>
  );
}
