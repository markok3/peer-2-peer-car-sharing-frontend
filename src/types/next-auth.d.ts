import type { DefaultSession } from "next-auth";
import type { AccountKind } from "@/features/auth";

declare module "next-auth" {
  /** What `auth()` and `useSession()` return. Holds no refresh or id token. */
  interface Session {
    accountKind: AccountKind;
    /** Keycloak access token for the Spring Boot API (Authorization: Bearer). */
    accessToken?: string;
    /** Set when the access token could not be refreshed: the person must log in again. */
    error?: "RefreshTokenError";
    user: DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  /** The encrypted session cookie. Only the server can read it. */
  interface JWT {
    kind: AccountKind;
    accessToken?: string;
    refreshToken?: string;
    idToken?: string;
    /** Access token expiry, in seconds since the epoch. */
    expiresAt: number;
    error?: "RefreshTokenError";
  }
}
