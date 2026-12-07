"use client";

import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { DatePicker } from "@/components/forms/DatePicker";
import { Input } from "@/components/ui/input";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useDriverLicenseStep } from "../hooks/useDriverLicenseStep";
import type { HostStepProps } from "../models/HostStepProps";
import type { DriverLicenseInput } from "../schemas/hostStepSchemas";

type LicenseField = { name: keyof DriverLicenseInput; label: string; description?: string; upper?: boolean };

const textFields: LicenseField[] = [
  { name: "firstName", label: "First name" },
  { name: "lastName", label: "Last name" },
  { name: "country", label: "Issuing country", description: "Two-letter country code, for example MK, DE or US.", upper: true },
  { name: "number", label: "License number" },
];

const thisYear = new Date().getFullYear();
/** Month ranges of the two date pickers: birth dates up to 100 years back, expiry dates up to 20 years ahead. */
const dateFields: (LicenseField & { startMonth: Date; endMonth: Date; defaultMonth: Date })[] = [
  {
    name: "dateOfBirth",
    label: "Date of birth",
    startMonth: new Date(thisYear - 100, 0),
    endMonth: new Date(thisYear - 18, 11),
    defaultMonth: new Date(thisYear - 30, 0),
  },
  {
    name: "expiresOn",
    label: "Expiration date",
    startMonth: new Date(thisYear, 0),
    endMonth: new Date(thisYear + 20, 11),
    defaultMonth: new Date(),
  },
];

/** Host step "Driver's license": hosts must be at least 21 and hold a license that has not expired. */
export function DriverLicenseStep({ eyebrow, onBack, onContinue }: HostStepProps) {
  const step = useDriverLicenseStep(onContinue);
  return (
    <form className="space-y-8" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Add your driver's license"
        description="Enter it exactly as it appears on your license. Hosts must be at least 21 years old."
      />
      <FieldGroup className="grid gap-6 sm:grid-cols-2">
        {textFields.map(({ name, label, description, upper }) => (
          <Controller
            key={name}
            name={name}
            control={step.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`license-${name}`}>{label}</FieldLabel>
                <Input
                  {...field}
                  id={`license-${name}`}
                  maxLength={name === "country" ? 2 : undefined}
                  className={upper ? "uppercase" : undefined}
                  autoComplete={name === "number" ? "off" : undefined}
                  placeholder={
                    name === "number" && step.savedLastDigits ? `Saved, ends in ${step.savedLastDigits}` : undefined
                  }
                  aria-invalid={fieldState.invalid}
                />
                {description && <FieldDescription>{description}</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        {dateFields.map(({ name, label, startMonth, endMonth, defaultMonth }) => (
          <Controller
            key={name}
            name={name}
            control={step.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`license-${name}`}>{label}</FieldLabel>
                <DatePicker
                  id={`license-${name}`}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  startMonth={startMonth}
                  endMonth={endMonth}
                  defaultMonth={defaultMonth}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
      </FieldGroup>
      {step.error && (
        <Alert variant="error">
          <AlertDescription>{step.error}</AlertDescription>
        </Alert>
      )}
      <WizardActions onBack={onBack} busy={step.busy} />
    </form>
  );
}
