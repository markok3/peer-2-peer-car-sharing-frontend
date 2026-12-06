import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";
import { defineConfig } from "vite";

// Keycloakify turns this React app into a Keycloak login theme (a .jar that Keycloak loads from /opt/keycloak/providers).
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    keycloakify({
      themeName: "carsharing",
      accountThemeImplementation: "none",
      // Keycloak 26 only: one jar with a stable name, mounted by the backend's docker-compose.
      keycloakVersionTargets: {
        "22-to-25": false,
        "all-other-versions": "carsharing-keycloak-theme.jar",
      },
      // Readable in the theme as kcContext.properties.CARSHARING_APP_URL; set it on the Keycloak container.
      environmentVariables: [{ name: "CARSHARING_APP_URL", default: "http://localhost:3000" }],
    }),
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
});
