import NextAuth, { customFetch } from "next-auth";
import Keycloak from "next-auth/providers/keycloak";
import { serverEnv } from "@/config/serverEnv";
import {
  clientSecretOf,
  issuerOf,
  keycloakFetch,
  kindOfProvider,
  providerIdOf,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/keycloak";
import { linkLogin } from "@/lib/auth/linkLogin";
import { needsRefresh, refreshAccessToken } from "@/lib/auth/refreshAccessToken";

/**
 * Authentication with Keycloak (Auth.js / NextAuth v5).
 *
 * Renters and hosts are separate Keycloak realms, so there are two providers. Each runs the Authorization Code flow
 * with PKCE against its realm; the code is exchanged for tokens here, on the server. The browser reaches Keycloak
 * under this app's origin (/auth); this server talks to Keycloak directly (keycloakFetch). The tokens live only in the
 * encrypted, httpOnly session cookie. The browser's session object carries the access token (for API calls) but
 * never the refresh token or the id token.
 */

export { issuerOf, providerIdOf } from "@/lib/auth/keycloak";

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  providers: (["renter", "host"] as const).map((kind) =>
    Keycloak({
      id: providerIdOf(kind),
      name: kind === "renter" ? "Renter" : "Host",
      clientId: serverEnv.keycloakClientId,
      clientSecret: clientSecretOf(kind),
      issuer: issuerOf(kind),
      [customFetch]: keycloakFetch,
    }),
  ),
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, account, trigger, session }) {
      // The person changed their name, email or profile photo in Settings (lib/auth/updateSessionProfile.ts): keep the
      // new values. A photo can also be removed (null), so only a missing image keeps the old one.
      if (trigger === "update" && session?.user) {
        const user = session.user as { name?: string | null; email?: string | null; image?: string | null };
        return {
          ...token,
          name: user.name ?? token.name,
          email: user.email ?? token.email,
          picture: user.image === undefined ? token.picture : user.image,
        };
      }
      // First request after the login: keep the tokens and link the login to its account in the backend.
      if (account) {
        const kind = kindOfProvider(account.provider);
        const linked = account.access_token
          ? await linkLogin(kind, account.access_token).catch((error) => {
              console.warn(`Could not link the ${kind} login to its account`, error);
              return null;
            })
          : null;
        return {
          ...token,
          kind,
          // The header shows the host's profile photo (thumbnail); renters have none yet.
          picture: linked && "profilePhoto" in linked ? (linked.profilePhoto?.thumbnailUrl ?? null) : null,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          idToken: account.id_token,
          expiresAt: account.expires_at ?? Math.floor(Date.now() / 1000) + 300,
          error: undefined,
        };
      }
      // Normally the proxy has already refreshed the token before the request got here (src/proxy.ts). This covers
      // route handlers and server actions, which can save the new cookie themselves.
      if (!needsRefresh(token)) {
        return token;
      }
      return refreshAccessToken(token);
    },
    session({ session, token }) {
      session.accountKind = token.kind;
      session.accessToken = token.accessToken;
      session.error = token.error;
      session.user.image = token.picture ?? null;
      return session;
    },
  },
});
