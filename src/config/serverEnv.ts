import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name} (see .env.example)`);
  }
  return value;
}

/** Server-only settings for Keycloak. Never import this from a client component. */
export const serverEnv = {
  /**
   * Keycloak's public URL, as the browser sees it and as it appears in the tokens' issuer: the app's own origin
   * under /auth, e.g. http://localhost:3000/auth (next.config.ts forwards it to Keycloak).
   */
  keycloakUrl: (process.env.KEYCLOAK_URL ?? "http://localhost:3000/auth").replace(/\/+$/, ""),
  /** Keycloak as this server reaches it directly, for back-channel calls (discovery, token, keys). */
  keycloakInternalUrl: (process.env.KEYCLOAK_INTERNAL_URL ?? "http://localhost:8180/auth").replace(/\/+$/, ""),
  /** The same client id exists in each realm. */
  keycloakClientId: process.env.KEYCLOAK_CLIENT_ID ?? "carsharing-web",
  keycloakRentersClientSecret: () => required("KEYCLOAK_RENTERS_CLIENT_SECRET"),
  keycloakHostsClientSecret: () => required("KEYCLOAK_HOSTS_CLIENT_SECRET"),
  /** Public URL of this app, used for the post-logout redirect. */
  appUrl: (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
} as const;
