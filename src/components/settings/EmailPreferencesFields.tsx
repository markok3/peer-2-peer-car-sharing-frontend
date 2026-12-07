"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { EmailPreferences } from "@/models/EmailPreferences";

const OPTIONS = [
  {
    name: "tripUpdates",
    label: "Trips and bookings",
    description: "Requests, confirmations, cancellations and reminders about your trips.",
  },
  {
    name: "tipsAndOffers",
    label: "Tips and offers",
    description: "Ideas for your next trip, news about the app and occasional offers.",
  },
] as const;

/**
 * The email switches of the Notifications tab, the same for renters and hosts. Account and security emails are
 * always sent, so their switch is shown on and cannot be turned off.
 */
export function EmailPreferencesFields({ control, disabled }: { control: Control<EmailPreferences>; disabled?: boolean }) {
  return (
    <FieldGroup>
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="email-account">Account and security</FieldLabel>
          <FieldDescription>Sign-in, verification and account changes. Always on, so you never miss them.</FieldDescription>
        </FieldContent>
        <Switch id="email-account" checked disabled aria-readonly />
      </Field>
      {OPTIONS.map((option) => (
        <div key={option.name} className="contents">
          <FieldSeparator />
          <Controller
            name={option.name}
            control={control}
            render={({ field }) => (
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`email-${option.name}`}>{option.label}</FieldLabel>
                  <FieldDescription>{option.description}</FieldDescription>
                </FieldContent>
                <Switch
                  id={`email-${option.name}`}
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={disabled}
                />
              </Field>
            )}
          />
        </div>
      ))}
    </FieldGroup>
  );
}
