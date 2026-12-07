"use client";

import { useRef } from "react";
import { Camera, Pencil } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostSettingsAccount } from "../../hooks/useHostSettings";
import { useProfilePhotoStep } from "../../hooks/useProfilePhotoStep";
import { HostLoadError } from "./HostLoadState";
import { HostPhoneSettings } from "./HostPhoneSettings";

/**
 * Settings → Profile for hosts: the profile photo guests see on every car, the name and email (Keycloak owns them:
 * "Edit name" opens Keycloak's form in our theme and comes back) and the mobile number.
 *
 * @param editNameHref link that starts the account action (from the auth feature, built by the page)
 */
export function HostProfileSettings({ editNameHref }: { editNameHref: string }) {
  const settings = useHostSettingsAccount();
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

      <Card>
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
          <CardDescription>Guests see your first name and photo; never your email or phone number.</CardDescription>
          <CardAction>
            <Button variant="outline" asChild>
              <a href={editNameHref}>
                <Pencil /> Edit name
              </a>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            <Item className="px-0">
              <ItemContent>
                <ItemTitle>Legal name</ItemTitle>
                <ItemDescription>
                  {account.firstName} {account.lastName}. Use the name on your ID and bank account.
                </ItemDescription>
              </ItemContent>
            </Item>
            <ItemSeparator />
            <Item className="px-0">
              <ItemContent>
                <ItemTitle>Email</ItemTitle>
                <ItemDescription>
                  {account.email}. You log in with it and we send booking emails there. To use another email, contact
                  host support.
                </ItemDescription>
              </ItemContent>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>

      <HostPhoneSettings />
    </div>
  );
}
