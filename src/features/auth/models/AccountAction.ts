/**
 * Changes to the login that stay in Keycloak's own screens, run as Keycloak "application initiated actions"
 * (kc_action): the person goes through the same login flow, Keycloak shows the form in our own theme
 * (keycloak-theme/), then comes back. Only the second step at login is left here: the name, email and password are
 * changed in the app's own Settings forms (the backend changes them in Keycloak).
 */
export const accountActions = {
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
