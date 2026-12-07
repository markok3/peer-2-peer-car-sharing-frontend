import type { AccountKind } from "@/features/auth";
import { serverEnv } from "@/config/serverEnv";

/**
 * Keycloak realms behind the two logins. Renters and hosts are separate realms (separate user bases); each has a
 * `carsharing-web` client with its own secret.
 */
const PROVIDER_ID: Record<AccountKind, string> = { renter: "keycloak-renter", host: "keycloak-host" };
const REALM: Record<AccountKind, string> = { renter: "renters", host: "hosts" };

export function providerIdOf(kind: AccountKind): string {
  return PROVIDER_ID[kind];
}

export function kindOfProvider(providerId: string): AccountKind {
  return providerId === PROVIDER_ID.host ? "host" : "renter";
}

export function issuerOf(kind: AccountKind): string {
  return `${serverEnv.keycloakUrl}/realms/${REALM[kind]}`;
}

/**
 * Server-to-Keycloak calls (discovery, code exchange, refresh, keys) go straight to Keycloak instead of looping
 * through this app's own /auth rewrite. Only the address changes: the issuer in the discovery document and in the
 * tokens stays the public one (Keycloak's hostname setting), so Auth.js still validates against issuerOf().
 */
export function keycloakFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (input instanceof Request) {
    return fetch(new Request(toInternalUrl(input.url), input), init);
  }
  return fetch(toInternalUrl(input.toString()), init);
}

export function toInternalUrl(url: string): string {
  return url.startsWith(`${serverEnv.keycloakUrl}/`)
    ? serverEnv.keycloakInternalUrl + url.slice(serverEnv.keycloakUrl.length)
    : url;
}

export function clientSecretOf(kind: AccountKind): string {
  return kind === "host" ? serverEnv.keycloakHostsClientSecret() : serverEnv.keycloakRentersClientSecret();
}

/** App session lifetime: the realms' ssoSessionMaxLifespan (10 hours). After that the person logs in again. */
export const SESSION_MAX_AGE_SECONDS = 10 * 60 * 60;
