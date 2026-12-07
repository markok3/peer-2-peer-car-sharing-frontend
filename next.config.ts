import type { NextConfig } from "next";

/**
 * Keycloak as this server reaches it directly (docker compose publishes it on 8180, under /auth). The browser
 * never uses this URL: it sees Keycloak under the app's own origin, http://localhost:3000/auth (rewrite below).
 */
const keycloakInternalUrl = (process.env.KEYCLOAK_INTERNAL_URL ?? "http://localhost:8180/auth").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Free Unsplash car photos until listings come from the backend
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // Keycloak's login pages, assets and endpoints under the app's own origin: the login looks and behaves like part
  // of the app (same URL, same cookies), and the login page can switch realms without a reload. In production a
  // reverse proxy in front of both does the same.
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
