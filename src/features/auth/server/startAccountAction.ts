import "server-only";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { auth, providerIdOf, signIn } from "@/auth";
import { authRoutes } from "@/config/authRoutes";
import { accountActions, isAccountAction } from "../models/AccountAction";

/**
 * GET /account-actions/{action}?returnTo=...: sends the logged-in renter or host to Keycloak to change their name,
 * password or second step (see AccountAction). Keycloak asks for the password again when the login is old, shows its
 * form in our theme and returns here through the normal login callback, which renews the session and copies the new
 * name to the backend. Nobody logged in goes to the renter login.
 */
export async function startAccountAction(request: NextRequest, action: string) {
  const session = await auth();
  const kind = session?.accountKind;
  if (!kind || session.error) {
    redirect(authRoutes.renter.login);
  }
  if (!isAccountAction(action)) {
    redirect(authRoutes[kind].home);
  }
  const returnTo = request.nextUrl.searchParams.get("returnTo");
  const safeReturn = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : authRoutes[kind].home;
  await signIn(providerIdOf(kind), { redirectTo: safeReturn }, { kc_action: accountActions[action] });
}
