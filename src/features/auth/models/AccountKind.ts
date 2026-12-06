/**
 * Which login the person used. Renters and hosts are separate Keycloak realms with separate accounts
 * (backend modules `renters` and `hosts`) and separate areas of this app: the renter site (`app/(renter)`) and the
 * host portal (`app/host`). One browser session is always exactly one kind.
 */
export type AccountKind = "renter" | "host";
