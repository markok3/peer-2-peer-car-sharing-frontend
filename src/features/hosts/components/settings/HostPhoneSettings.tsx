"use client";

import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { useHostPhoneSettings } from "../../hooks/useHostContactSettings";

/** Settings → Profile: the host's mobile number (we text about trips; guests can call during a trip). */
export function HostPhoneSettings() {
  const phone = useHostPhoneSettings();
  const { control } = phone.form;
  return (
    <form noValidate onSubmit={phone.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Mobile number</CardTitle>
          <CardDescription>
            We text you about trips, and guests can reach you during a trip. It is never shown on your cars.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Controller
              name="phoneNumber"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-phone">Mobile number</FieldLabel>
                  <Input
                    {...field}
                    id="settings-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+389 70 123 456"
                    className="max-w-sm"
                    disabled={phone.codeSent}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>In international format, starting with + and the country code.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {phone.verificationRequired && phone.codeSent && (
              <Controller
                name="code"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="settings-phone-code">Code</FieldLabel>
                    <InputOTP id="settings-phone-code" maxLength={6} value={field.value} onChange={field.onChange} autoFocus>
                      <InputOTPGroup>
                        {Array.from({ length: 6 }, (_, index) => (
                          <InputOTPSlot key={index} index={index} aria-invalid={fieldState.invalid} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                    <FieldDescription>
                      We sent a six-digit code by SMS.{" "}
                      <Button type="button" variant="link" className="h-auto p-0" onClick={phone.changeNumber}>
                        Change number
                      </Button>
                    </FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            )}
          </FieldGroup>
          {phone.error && (
            <Alert variant="error" className="mt-4">
              <AlertDescription>{phone.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={phone.busy}>
            {phone.busy && <Spinner />}
            {phone.submitLabel}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
