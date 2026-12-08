import { NextResponse, type NextRequest } from "next/server";
import { authRoutes } from "@/config/authRoutes";
import type { AccountKind } from "@/features/auth";
import { refreshSessionInProxy } from "@/lib/auth/sessionCookie";

/**
 * Runs before every page (Next.js 16 "proxy", formerly middleware). Two jobs:
 *
 * 1. Keep the session fresh: refresh the Keycloak access token shortly before it expires (see
 *    lib/auth/sessionCookie.ts). A failed refresh logs the person out.
 * 2. Pick the right login. The app has two sides with separate logins:
 *    - the host portal, /host/** (except its login and sign-up pages), needs a host login;
 *    - the renter's own pages (trips, checkout, account, inbox, favourites, support, appeal, claims) need a renter login.
 *    Anyone else goes to that side's login page and comes back afterwards. Public pages need nothing.
 *
 * This is not the security boundary: the backend checks the token and the role on every API call, and the
 * aggregates check the business rules.
 */
const HOST_PUBLIC = [authRoutes.host.login, authRoutes.host.signup];
const RENTER_PATHS = ["/trips", "/checkout", "/account", "/inbox", "/favourites", "/support", "/appeal", "/claims"];

function isUnder(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function requiredKind(pathname: string): AccountKind | null {
  if (isUnder(pathname, authRoutes.host.home)) {
    return HOST_PUBLIC.some((path) => isUnder(pathname, path)) ? null : "host";
  }
  return RENTER_PATHS.some((path) => isUnder(pathname, path)) ? "renter" : null;
}

export async function proxy(request: NextRequest) {
  const session = await refreshSessionInProxy(request);
  const { pathname, search } = request.nextUrl;
  const kind = requiredKind(pathname);

  let response: NextResponse;
  if (kind && session.token?.kind !== kind) {
    const login = new URL(authRoutes[kind].login, request.nextUrl.origin);
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    response = NextResponse.redirect(login);
  } else {
    // Pass the (possibly refreshed) cookies on to the page render.
    response = NextResponse.next({ request: { headers: request.headers } });
  }
  session.cookies.forEach((cookie) => response.cookies.set(cookie));
  return response;
}

export const config = {
  // Every page, but not Auth.js's own routes, Keycloak under /auth (next.config.ts), Next.js assets or static files.
  matcher: ["/((?!api/auth|auth/|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|txt)$).*)"],
};
