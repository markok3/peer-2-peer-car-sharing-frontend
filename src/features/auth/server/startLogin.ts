import "server-only";
import type { NextRequest } from "next/server";
import { providerIdOf, signIn } from "@/auth";
import { authRoutes } from "@/config/authRoutes";
import type { AccountKind } from "../models/AccountKind";

/** Only same-site paths are allowed after login, never another origin. Defaults to the side's home page. */
function safePath(kind: AccountKind, path: string | null): string {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : authRoutes[kind].home;
}

/**
 * GET /login, /signup, /host/login and /host/signup. There is no login page in the app: these routes start the
 * OpenID Connect login (code flow with PKCE) for the right realm and redirect to it. Keycloak then shows our own
 * design (the `carsharing` theme in keycloak-theme/), where the person can switch between renter and host, which
 * comes back here with `?as=renter|host`.
 *
 * @param defaultKind the side of the route, used when `?as=` is missing
 * @param signup open Keycloak's sign-up form instead of the login form (prompt=create)
 */
export async function startLogin(request: NextRequest, defaultKind: AccountKind, signup: boolean) {
  const params = request.nextUrl.searchParams;
  const as = params.get("as");
  const kind: AccountKind = as === "renter" || as === "host" ? as : defaultKind;
  await signIn(
    providerIdOf(kind),
    { redirectTo: safePath(kind, params.get("callbackUrl")) },
    signup ? { prompt: "create" } : undefined,
  );
}
