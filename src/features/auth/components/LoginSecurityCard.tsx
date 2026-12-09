import { LogOut, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item";
import { logOut } from "../actions/authActions";
import { accountActionPath } from "../models/AccountAction";

/**
 * "Login and security" in Settings, for renters and hosts, below the password form: the second step at login (set up
 * at Keycloak in our own theme, an account action; the link is a plain <a>, never prefetched) and logging out.
 *
 * @param returnTo the settings page to come back to
 */
export function LoginSecurityCard({ returnTo }: { returnTo: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Login</CardTitle>
        <CardDescription>A second step at login keeps your account safe even if someone learns your password.</CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          <Item className="px-0">
            <ItemMedia variant="icon">
              <Smartphone />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Two-step verification</ItemTitle>
              <ItemDescription className="line-clamp-none">
                Ask for a code from an authenticator app (like Google Authenticator) when you log in.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="outline" asChild>
                <a href={accountActionPath("two-step", returnTo)}>Set up</a>
              </Button>
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item className="px-0">
            <ItemMedia variant="icon">
              <LogOut />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Log out</ItemTitle>
              <ItemDescription>End your session on this device.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <form action={logOut}>
                <Button type="submit" variant="outline">
                  Log out
                </Button>
              </form>
            </ItemActions>
          </Item>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
