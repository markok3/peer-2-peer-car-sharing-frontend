"use client";

import { RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { EmailPreferencesFields } from "@/components/settings/EmailPreferencesFields";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useRenterEmailPreferences } from "../../hooks/useRenterEmailPreferences";

/** Settings → Notifications for renters: which emails they get. */
export function RenterNotificationSettings() {
  const prefs = useRenterEmailPreferences();

  if (prefs.loading || (!prefs.account && !prefs.error)) {
    return <SettingsCardSkeleton rows={3} />;
  }
  if (!prefs.account) {
    return (
      <Alert variant="error">
        <AlertTitle>Your settings could not be loaded</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {prefs.error?.message}
          <Button variant="outline" size="sm" onClick={prefs.reload}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form noValidate onSubmit={prefs.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
          <CardDescription>We send emails to {prefs.account.email}.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <EmailPreferencesFields control={prefs.form.control} disabled={prefs.saving} />
          {prefs.saveError && (
            <Alert variant="error">
              <AlertDescription>{prefs.saveError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={prefs.saving || !prefs.dirty}>
            {prefs.saving && <Spinner />}
            Save
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
