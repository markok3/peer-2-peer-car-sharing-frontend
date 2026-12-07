"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { NameValues } from "@/lib/forms/accountSchemas";

export type NameSettingsProps = {
  form: UseFormReturn<NameValues>;
  onSubmit: () => void;
  saving: boolean;
  /** An error that belongs to no field. */
  error: string | null;
};

/**
 * Settings → Profile: the legal name, the same for renters and hosts. The data and the form live in the feature's
 * hook; this only renders it.
 *
 * @param description what the name is used for, on this side of the app
 */
export function NameSettingsCard({ name, description }: { name: NameSettingsProps; description: string }) {
  const { control } = name.form;
  return (
    <form noValidate onSubmit={name.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Legal name</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-first-name">First name</FieldLabel>
                  <Input
                    {...field}
                    id="settings-first-name"
                    autoComplete="given-name"
                    disabled={name.saving}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="lastName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-last-name">Last name</FieldLabel>
                  <Input
                    {...field}
                    id="settings-last-name"
                    autoComplete="family-name"
                    disabled={name.saving}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
          {name.error && (
            <Alert variant="error">
              <AlertDescription>{name.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={name.saving}>
            {name.saving && <Spinner />}
            Save name
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
