"use client";

import { Pencil, RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from "@/components/ui/item";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useRenterAccount } from "../../hooks/useRenterAccount";

/**
 * Settings → Profile for renters: name and email. Keycloak owns both, so "Edit name" opens Keycloak's profile form
 * in our theme (an account action) and comes back here; the email is the login and stays as it is.
 *
 * @param editNameHref link that starts the account action (from the auth feature, built by the page)
 */
export function RenterProfileSettings({ editNameHref }: { editNameHref: string }) {
  const { account, initials, loading, error, reload } = useRenterAccount();

  if (loading || (!account && !error)) {
    return <SettingsCardSkeleton rows={2} />;
  }
  if (!account) {
    return (
      <Alert variant="error">
        <AlertTitle>Your profile could not be loaded</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {error?.message}
          <Button variant="outline" size="sm" onClick={reload}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
        <CardDescription>Hosts see your first name when you book their car.</CardDescription>
        <CardAction>
          <Button variant="outline" asChild>
            <a href={editNameHref}>
              <Pencil /> Edit name
            </a>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarFallback className="text-h4">{initials}</AvatarFallback>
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
        <ItemGroup>
          <Item className="px-0">
            <ItemContent>
              <ItemTitle>Legal name</ItemTitle>
              <ItemDescription>
                {account.firstName} {account.lastName}. Use the name on your driver&apos;s license.
              </ItemDescription>
            </ItemContent>
          </Item>
          <ItemSeparator />
          <Item className="px-0">
            <ItemContent>
              <ItemTitle>Email</ItemTitle>
              <ItemDescription>
                {account.email}. You log in with it and we send your trip emails there. To use another email, contact
                support.
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
