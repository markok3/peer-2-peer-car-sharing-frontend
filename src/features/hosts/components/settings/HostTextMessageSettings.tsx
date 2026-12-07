"use client";

import Link from "next/link";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useHostSmsPreferences } from "../../hooks/useHostSettings";

/** Settings → Notifications for hosts: which text messages they get on their verified mobile number. */
export function HostTextMessageSettings() {
  const prefs = useHostSmsPreferences();
  if (!prefs.account) return null;
  const phoneNumber = prefs.account.phoneNumber;

  return (
    <form noValidate onSubmit={prefs.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Text messages</CardTitle>
          <CardDescription>
            {phoneNumber ? (
              <>We text {phoneNumber} about what needs you soon. Verification codes are always sent.</>
            ) : (
              <>
                Add your mobile number in{" "}
                <Link href="/host/settings/profile" className="underline underline-offset-4">
                  Profile
                </Link>{" "}
                to get texts about your trips.
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FieldGroup>
            <Controller
              name="tripUpdates"
              control={prefs.form.control}
              render={({ field }) => (
                <Field orientation="horizontal" data-disabled={!phoneNumber || undefined}>
                  <FieldContent>
                    <FieldLabel htmlFor="sms-tripUpdates">Trips and bookings</FieldLabel>
                    <FieldDescription>
                      New requests to answer, instant bookings, cancellations by renters, and reminders the day before
                      a pick-up or a return.
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="sms-tripUpdates"
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    onBlur={field.onBlur}
                    disabled={prefs.saving || !phoneNumber}
                  />
                </Field>
              )}
            />
          </FieldGroup>
          {prefs.saveError && (
            <Alert variant="error">
              <AlertDescription>{prefs.saveError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={prefs.saving || !prefs.dirty || !phoneNumber}>
            {prefs.saving && <Spinner />}
            Save
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
