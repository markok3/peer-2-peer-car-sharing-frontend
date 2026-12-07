"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import type { PasswordChangeValues } from "@/lib/forms/accountSchemas";
import type { PasswordStrength } from "@/lib/forms/passwordStrength";

export type PasswordSettingsProps = {
  form: UseFormReturn<PasswordChangeValues>;
  onSubmit: () => void;
  saving: boolean;
  error: string | null;
  /** How strong the new password looks while it is typed. */
  strength: PasswordStrength;
};

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
] as const;

/**
 * Settings → Login and security: change the password, the same for renters and hosts. Saving signs out every other
 * device; this one stays logged in.
 */
export function PasswordSettingsCard({ password }: { password: PasswordSettingsProps }) {
  const { control } = password.form;
  const { strength } = password;
  return (
    <form noValidate onSubmit={password.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Use a long password you don&apos;t use anywhere else. Changing it signs you out on your other devices.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FieldGroup>
            {FIELDS.map((input) => (
              <Controller
                key={input.name}
                name={input.name}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`settings-${input.name}`}>{input.label}</FieldLabel>
                    <Input
                      {...field}
                      id={`settings-${input.name}`}
                      type="password"
                      autoComplete={input.autoComplete}
                      className="max-w-sm"
                      disabled={password.saving}
                      aria-invalid={fieldState.invalid}
                    />
                    {input.name === "newPassword" && (
                      <div className="flex max-w-sm flex-col gap-1.5" aria-live="polite">
                        <Progress value={strength.score * 25} aria-label="Password strength" className="h-1.5" />
                        <FieldDescription>
                          {strength.label && <span className="font-medium text-foreground">{strength.label}. </span>}
                          {strength.hint}
                        </FieldDescription>
                      </div>
                    )}
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            ))}
          </FieldGroup>
          {password.error && (
            <Alert variant="error">
              <AlertDescription>{password.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={password.saving}>
            {password.saving && <Spinner />}
            Change password
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
