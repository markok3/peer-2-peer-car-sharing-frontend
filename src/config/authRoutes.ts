import type { AccountKind } from "@/features/auth";

/**
 * Where each side of the app starts and logs in. The renter site is the public site at `/`; the host portal is
 * `/host` with its own login. Used by the proxy (route guard), the auth actions and the login pages.
 */
export const authRoutes: Record<AccountKind, { home: string; login: string; signup: string }> = {
  renter: { home: "/", login: "/login", signup: "/signup" },
  host: { home: "/host", login: "/host/login", signup: "/host/signup" },
};
