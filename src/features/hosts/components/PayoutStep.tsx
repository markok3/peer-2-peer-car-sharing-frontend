"use client";

import { Controller } from "react-hook-form";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { usePayoutStep } from "../hooks/usePayoutStep";
import type { HostStepProps } from "../models/HostStepProps";

/** Host step "Payout". A placeholder: the bank account is saved, payouts are not connected yet. */
export function PayoutStep({ eyebrow, onBack, onContinue }: HostStepProps) {
  const step = usePayoutStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-8" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="How should we pay you?"
        description="Earnings from your trips are paid to this bank account."
      />
      <Alert variant="info">
        <Info />
        <AlertTitle>Payouts are coming soon</AlertTitle>
        <AlertDescription>We only save your bank details for now; no money is moved yet.</AlertDescription>
      </Alert>
      <FieldGroup>
        <Controller
          name="accountHolder"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="payout-holder">Account holder</FieldLabel>
              <Input {...field} id="payout-holder" autoComplete="name" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="iban"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="payout-iban">IBAN</FieldLabel>
              <Input
                {...field}
                id="payout-iban"
                className="uppercase"
                placeholder="MK07 2501 2000 0058 984"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>The international bank account number printed on your bank card or statement.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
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
