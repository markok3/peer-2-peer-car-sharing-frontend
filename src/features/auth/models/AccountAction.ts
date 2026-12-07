/**
 * Changes to the login itself that Keycloak owns, run as Keycloak "application initiated actions" (kc_action): the
 * person goes through the same login flow, Keycloak shows the form in our own theme (keycloak-theme/), then comes
 * back. The app never sees a password. The new name reaches the backend on the way back (linkLogin copies it).
 */
export const accountActions = {
  /** First and last name. The email is the login and cannot be changed here. */
  profile: "UPDATE_PROFILE",
  password: "UPDATE_PASSWORD",
  /** An authenticator app (one-time codes) as a second step at login. */
  "two-step": "CONFIGURE_TOTP",
} as const;

export type AccountAction = keyof typeof accountActions;

export function isAccountAction(value: string): value is AccountAction {
  return Object.hasOwn(accountActions, value);
}

/** Link that starts an account action and comes back to `returnTo` (a path of this app). Use a plain <a>. */
export function accountActionPath(action: AccountAction, returnTo: string): string {
  return `/account-actions/${action}?${new URLSearchParams({ returnTo })}`;
}
