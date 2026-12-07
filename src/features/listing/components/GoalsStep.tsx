"use client";

import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useGoalsStep } from "../hooks/useListingSteps";
import { carUsageLabels, sharingGoalLabels, type CarUsage, type SharingGoal } from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

/** Step "Your goals" (optional): why the host shares the car and how often it is used today. */
export function GoalsStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useGoalsStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-10" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="What are your goals?"
        description="This helps us suggest prices and availability that fit you. You can change it any time, or skip it."
      />
      <Controller
        name="goals"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend>Why do you want to share your car?</FieldLegend>
            <FieldDescription>Choose all that apply.</FieldDescription>
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(sharingGoalLabels) as SharingGoal[]).map((goal) => (
                <FieldLabel key={goal} htmlFor={`goal-${goal}`}>
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <Checkbox
                      id={`goal-${goal}`}
                      name={field.name}
                      aria-invalid={fieldState.invalid}
                      checked={field.value.includes(goal)}
                      onCheckedChange={(checked) =>
                        field.onChange(checked ? [...field.value, goal] : field.value.filter((g) => g !== goal))
                      }
                    />
                    <FieldContent>
                      <FieldTitle>{sharingGoalLabels[goal].title}</FieldTitle>
                      <FieldDescription>{sharingGoalLabels[goal].description}</FieldDescription>
                    </FieldContent>
                  </Field>
                </FieldLabel>
              ))}
            </div>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />
      <Controller
        name="carUsage"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend>How often do you use this car today?</FieldLegend>
            <RadioGroup
              name={field.name}
              className="grid gap-3 sm:grid-cols-2"
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(value as CarUsage)}
              aria-invalid={fieldState.invalid}
            >
              {(Object.keys(carUsageLabels) as CarUsage[]).map((usage) => (
                <FieldLabel key={usage} htmlFor={`usage-${usage}`}>
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldTitle>{carUsageLabels[usage]}</FieldTitle>
                    </FieldContent>
                    <RadioGroupItem id={`usage-${usage}`} value={usage} aria-invalid={fieldState.invalid} />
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
