import type { KcContext } from "./KcContext";

/**
 * Which side of the marketplace a Keycloak page belongs to. Each side is its own realm, so the realm name decides
 * the mode (and colours) of the page: renters is Midnight Pink, hosts is sky blue, staff is the plain back office.
 */
export type Side = "renter" | "host" | "staff";

export function sideOf(realmName: string): Side {
  if (realmName === "hosts") {
    return "host";
  }
  return realmName === "staff" ? "staff" : "renter";
}

/** The Next.js app; set CARSHARING_APP_URL on the Keycloak container (see docker-compose). */
export function appUrlOf(kcContext: KcContext): string {
  return (kcContext.properties.CARSHARING_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/**
 * Switching between renter and host means switching realms, which needs a new login request from the app.
 * The app's /login and /signup routes start one for the requested side (`?as=renter|host`).
 */
export function switchSideUrl(kcContext: KcContext, to: "renter" | "host", mode: "login" | "register"): string {
  return `${appUrlOf(kcContext)}/${mode === "register" ? "signup" : "login"}?as=${to}`;
}
