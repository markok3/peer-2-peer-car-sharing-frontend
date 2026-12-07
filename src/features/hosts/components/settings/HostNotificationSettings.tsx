"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { EmailPreferencesFields } from "@/components/settings/EmailPreferencesFields";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostEmailPreferences } from "../../hooks/useHostSettings";
import { HostLoadError } from "./HostLoadState";
import { HostTextMessageSettings } from "./HostTextMessageSettings";

/** Settings → Notifications for hosts: which emails and text messages they get. */
export function HostNotificationSettings() {
  const prefs = useHostEmailPreferences();

  if (!prefs.account) {
    return prefs.loadError ? (
      <HostLoadError message={prefs.loadError.message} onRetry={prefs.reload} />
    ) : (
      <SettingsCardSkeleton rows={3} />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <form noValidate onSubmit={prefs.onSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Email</CardTitle>
            <CardDescription>
              We send emails to {prefs.account.email}. If you turn off trip emails, check your trips here so you don&apos;t
              miss a request.
            </CardDescription>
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
      <HostTextMessageSettings />
    </div>
  );
}
