"use client";

import { MailCheck, Pencil } from "lucide-react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { EmailChangeValues } from "@/lib/forms/accountSchemas";

export type EmailSettingsProps = {
  currentEmail: string;
  /** A new email waiting for its confirmation link to be opened. */
  pending: { email: string; expiresAt: string } | null;
  /** The change form is open. */
  editing: boolean;
  startEditing: () => void;
  stopEditing: () => void;
  /** Opens the form again for the pending address: a new link needs the password again. */
  resend: () => void;
  cancelChange: () => void;
  cancelling: boolean;
  form: UseFormReturn<EmailChangeValues>;
  onSubmit: () => void;
  saving: boolean;
  error: string | null;
};

/**
 * Settings → Profile: the email, which is also the login, the same for renters and hosts. A change needs the current
 * password and only happens once the link sent to the new address is opened; until then the card says where the link
 * went and when it expires, with "Send a new link" and "Cancel change".
 *
 * @param usage what the email is used for, on this side of the app
 */
export function EmailSettingsCard({ email, usage }: { email: EmailSettingsProps; usage: string }) {
  const { control } = email.form;
  return (
    <form noValidate onSubmit={email.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
          <CardDescription>
            <span className="font-medium text-foreground">{email.currentEmail}</span>. {usage}
          </CardDescription>
          {!email.editing && (
            <CardAction>
              <Button type="button" variant="outline" onClick={email.startEditing}>
                <Pencil /> Change email
              </Button>
            </CardAction>
          )}
        </CardHeader>
        {(email.pending || email.editing || email.error) && (
          <CardContent className="flex flex-col gap-4">
            {email.pending && (
              <Alert variant="info">
                <MailCheck />
                <AlertTitle>Confirm your new email</AlertTitle>
                <AlertDescription className="flex flex-col items-start gap-3">
                  <p>
                    We sent a link to <span className="font-medium">{email.pending.email}</span>. It expires{" "}
                    {email.pending.expiresAt}. You keep logging in with {email.currentEmail} until you open it.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={email.resend} disabled={email.cancelling}>
                      Send a new link
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={email.cancelChange} disabled={email.cancelling}>
                      {email.cancelling && <Spinner />}
                      Cancel change
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}
            {email.editing && (
              <FieldGroup>
                <Controller
                  name="newEmail"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="settings-new-email">New email</FieldLabel>
                      <Input
                        {...field}
                        id="settings-new-email"
                        type="email"
                        autoComplete="email"
                        className="max-w-sm"
                        disabled={email.saving}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldDescription>We&apos;ll send a link there. Nothing changes until you open it.</FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name="currentPassword"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="settings-email-password">Current password</FieldLabel>
                      <Input
                        {...field}
                        id="settings-email-password"
                        type="password"
                        autoComplete="current-password"
                        className="max-w-sm"
                        disabled={email.saving}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldDescription>To keep your account safe, confirm it&apos;s you.</FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              </FieldGroup>
            )}
            {email.error && (
              <Alert variant="error">
                <AlertDescription>{email.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        )}
        {email.editing && (
          <CardFooter className="justify-end gap-2 border-t">
            <Button type="button" variant="ghost" onClick={email.stopEditing} disabled={email.saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={email.saving}>
              {email.saving && <Spinner />}
              Send confirmation link
            </Button>
          </CardFooter>
        )}
      </Card>
    </form>
  );
}
