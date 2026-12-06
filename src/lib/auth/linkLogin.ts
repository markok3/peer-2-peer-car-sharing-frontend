import type { AccountKind } from "@/features/auth";
import type { HostAccount } from "@/features/hosts";
import type { RenterAccount } from "@/features/renters";
import { httpClient } from "@/lib/api/httpClient";

/**
 * Links a fresh Keycloak login to its account in the backend: `PUT /v1/renters/me` (renters module) or
 * `PUT /v1/hosts/me` (hosts module). The first call opens the account; later calls copy name and email from
 * Keycloak. Safe to call on every login. Called only by `src/auth.ts`, which is why it lives in lib/ and not in a
 * feature: the auth config must not import feature code that imports the auth config back.
 */
export function linkLogin(kind: AccountKind, accessToken: string): Promise<RenterAccount | HostAccount> {
  const path = kind === "renter" ? "/v1/renters/me" : "/v1/hosts/me";
  return httpClient(path, { method: "PUT", accessToken });
}
