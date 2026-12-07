"use client";

import { RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmailSettingsCard } from "@/components/settings/EmailSettingsCard";
import { NameSettingsCard } from "@/components/settings/NameSettingsCard";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useRenterProfileSettings } from "../../hooks/useRenterLoginSettings";

/**
 * Settings → Profile for renters: the legal name and the email, both changed right here. The backend changes the
 * login in Keycloak too; a new email only takes effect once the renter opens the link sent to it.
 */
export function RenterProfileSettings() {
  const profile = useRenterProfileSettings();
  const { account } = profile;

  if (profile.loading || (!account && !profile.error)) {
    return (
      <div className="flex flex-col gap-6">
        <SettingsCardSkeleton rows={2} />
        <SettingsCardSkeleton rows={1} />
      </div>
    );
  }
  if (!account) {
    return (
      <Alert variant="error">
        <AlertTitle>Your profile could not be loaded</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {profile.error?.message}
          <Button variant="outline" size="sm" onClick={profile.reload}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarFallback className="text-h4">{profile.initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <span className="text-h4">
            {account.firstName} {account.lastName}
          </span>
          {account.driverLicense?.verified ? (
            <Badge variant="success">Verified driver</Badge>
          ) : (
            <Badge variant="secondary">License not verified yet</Badge>
          )}
        </div>
      </div>
      <NameSettingsCard
        name={profile.name}
        description="Use the name on your driver's license. Hosts see your first name when you book their car."
      />
      <EmailSettingsCard email={profile.email} usage="You log in with it and we send your trip emails there." />
    </div>
  );
}
