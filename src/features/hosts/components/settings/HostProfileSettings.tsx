"use client";

import { useRef } from "react";
import { Camera } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { EmailSettingsCard } from "@/components/settings/EmailSettingsCard";
import { NameSettingsCard } from "@/components/settings/NameSettingsCard";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostLoginDetails } from "../../hooks/useHostLoginSettings";
import { useHostSettingsAccount } from "../../hooks/useHostSettings";
import { useProfilePhotoStep } from "../../hooks/useProfilePhotoStep";
import { HostLoadError } from "./HostLoadState";
import { HostPhoneSettings } from "./HostPhoneSettings";

/**
 * Settings → Profile for hosts: the profile photo guests see on every car, the legal name and email (changed right
 * here; the backend changes the login in Keycloak too, a new email only once its link is opened) and the mobile number.
 */
export function HostProfileSettings() {
  const settings = useHostSettingsAccount();
  const details = useHostLoginDetails();
  const photo = useProfilePhotoStep();
  const fileInput = useRef<HTMLInputElement>(null);
  const { account } = settings;

  if (!account) {
    return settings.loadError ? (
      <HostLoadError message={settings.loadError.message} onRetry={settings.reload} />
    ) : (
      <div className="flex flex-col gap-6">
        <SettingsCardSkeleton rows={1} />
        <SettingsCardSkeleton rows={2} />
        <SettingsCardSkeleton rows={1} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile photo</CardTitle>
          <CardDescription>Guests see it on all your cars. Use a clear, friendly photo of your face.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar className="size-20">
            {photo.photoUrl && <AvatarImage src={photo.photoUrl} alt="Your profile photo" />}
            <AvatarFallback className="text-h4">{settings.initials || <Camera />}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-2">
            <Input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label="Choose a profile photo"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                photo.choose(file);
              }}
            />
            <Button type="button" variant="outline" className="w-fit" disabled={photo.busy} onClick={() => fileInput.current?.click()}>
              {photo.busy ? <Spinner /> : <Camera />}
              {photo.hasPhoto ? "Change photo" : "Upload photo"}
            </Button>
            <p className="text-sm text-muted-foreground">JPEG, PNG or WebP. We remove location data from photos.</p>
          </div>
        </CardContent>
        {photo.error && (
          <CardContent>
            <Alert variant="error">
              <AlertDescription>{photo.error}</AlertDescription>
            </Alert>
          </CardContent>
        )}
      </Card>

      <NameSettingsCard
        name={details.name}
        description="Use the name on your ID and bank account. Guests see your first name and photo, never your email or phone number."
      />
      <EmailSettingsCard email={details.email} usage="You log in with it and we send your booking emails there." />

      <HostPhoneSettings />
    </div>
  );
}
