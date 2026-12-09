import type { NextConfig } from "next";

/**
 * Keycloak as this server reaches it directly (docker compose publishes it on 8180, under /auth). The browser
 * never uses this URL: it sees Keycloak under the app's own origin, http://localhost:3000/auth (rewrite below).
 */
const keycloakInternalUrl = (process.env.KEYCLOAK_INTERNAL_URL ?? "http://localhost:8180/auth").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // The container image (Dockerfile) builds the self-contained server: NEXT_OUTPUT=standalone. `next dev` and
  // `next start` are unchanged.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  // Free Unsplash car photos until listings come from the backend
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // Keycloak's login pages, assets and endpoints under the app's own origin: the login looks and behaves like part
  // of the app (same URL, same cookies), and the login page can switch realms without a reload. In production a
  // reverse proxy in front of both does the same.
  // Support requests live in Messages (support v6 slice 4). The old support pages, which emails still link to, send
  // there: the list to the inbox's Support filter, a request (its id is a UUID, unlike /support/new) to its panel.
  async redirects() {
    const caseId = ":caseId([0-9a-fA-F-]{36})";
    return [
      { source: "/support", destination: "/inbox?filter=support", permanent: false },
      { source: `/support/${caseId}`, destination: "/inbox/support/:caseId", permanent: false },
      { source: "/inbox/support", destination: "/inbox?filter=support", permanent: false },
      { source: "/host/support", destination: "/host/messages?filter=support", permanent: false },
      { source: `/host/support/${caseId}`, destination: "/host/messages/support/:caseId", permanent: false },
      { source: "/host/messages/support", destination: "/host/messages?filter=support", permanent: false },
      // Every damage claim is listed in the resolution centre (claims v2).
      { source: "/claims", destination: "/resolution-centre", permanent: false },
      { source: "/host/claims", destination: "/host/resolution-centre", permanent: false },
    ];
  },
  async rewrites() {
    return [{ source: "/auth/:path*", destination: `${keycloakInternalUrl}/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
