"use client";

import { Controller } from "react-hook-form";
import { CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useMobileNumberStep } from "../hooks/useMobileNumberStep";
import type { HostStepProps } from "../models/HostStepProps";

/** Host step "Mobile number" (a code by SMS only once verification is turned on). */
export function MobileNumberStep({ eyebrow, onBack, onContinue }: HostStepProps) {
  const step = useMobileNumberStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-8" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Add your mobile number"
        description="We text you about trips, and guests can reach you during a trip. It is never shown on your listing."
      />
      <FieldGroup>
        <Controller
          name="phoneNumber"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
              <Input
                {...field}
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+389 70 123 456"
                disabled={step.codeSent}
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>In international format, starting with + and the country code.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {step.savedNumber && !step.codeSent && (
          <p className="flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-4" /> {step.savedNumber} is saved.
          </p>
        )}
        {step.verificationRequired && step.codeSent && (
          <Controller
            name="code"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="code">Code</FieldLabel>
                <InputOTP id="code" maxLength={6} value={field.value} onChange={field.onChange} autoFocus>
                  <InputOTPGroup>
                    {Array.from({ length: 6 }, (_, index) => (
                      <InputOTPSlot key={index} index={index} aria-invalid={fieldState.invalid} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                <FieldDescription>
                  We sent a six-digit code by SMS.{" "}
                  <Button type="button" variant="link" className="h-auto p-0" onClick={step.changeNumber}>
                    Change number
                  </Button>{" "}
                  or{" "}
                  <Button type="button" variant="link" className="h-auto p-0" disabled={step.busy} onClick={step.sendCode}>
                    {step.busy && <Spinner />}send a new code
                  </Button>
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}
      </FieldGroup>
      {step.error && (
        <Alert variant="error">
          <AlertDescription>{step.error}</AlertDescription>
        </Alert>
      )}
      <WizardActions onBack={onBack} busy={step.busy} continueLabel={step.continueLabel} />
    </form>
  );
}
