import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Which other features each feature may import (through their index.ts), like a backend module's
 * allowedDependencies. Most features need none, or only the shared ones (auth, media). Booking (checkout and the
 * trip page), search (cards with the save button) and dashboard (the host's overview) put other features' screens
 * together. Anything else meets on the page in src/app: the page passes one feature's parts into another's slots
 * (for example the car page puts the booking box, reviews and the save button into listing's CarDetails).
 * Add a feature here when it is created; a new dependency is a design decision, not a lint fix.
 */
const featureDependencies = {
  auth: [],
  media: [],
  payments: [],
  balances: [],
  reviews: [],
  favourites: ["auth"],
  inspections: ["media"],
  messaging: ["media"],
  listing: ["media"],
  renters: ["auth", "messaging"],
  hosts: ["auth", "balances", "media", "messaging"],
  booking: ["auth", "inspections", "messaging", "payments", "renters", "reviews"],
  search: ["favourites", "listing"],
  support: ["media", "reviews"],
  claims: ["media"],
  marketing: [],
  dashboard: ["balances", "booking", "hosts", "inspections", "listing", "messaging", "reviews"],
};

const deepFeatureImport = {
  regex: "^@/features/[^/]+/(?!server$).+",
  message:
    "Import a feature through its public API (\"@/features/<name>\", or \"@/features/<name>/server\" for server-only parts), not its internals.",
};

const noApiInComponents = {
  group: ["@/lib/api/*", "**/api/*", "axios"],
  message: "Components don't call APIs. Use a hook from the feature's hooks/ folder.",
};

const onlyAllowedFeatures = (feature, allowed) => ({
  regex: `^@/features/(?!(?:${[feature, ...allowed].join("|")})(?:/server)?$)[^/]+`,
  message:
    allowed.length > 0
      ? `The ${feature} feature may import only these features: ${allowed.join(", ")} (featureDependencies in eslint.config.mjs). Let the page put the features together instead.`
      : `The ${feature} feature imports no other feature (featureDependencies in eslint.config.mjs). Let the page put the features together instead.`,
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Features are used only through their public index.ts (or server.ts for server-only parts).
  // Inside a feature, import its own files with relative paths.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [deepFeatureImport] }],
    },
  },

  // View layer outside features (pages, shared components): never call the HTTP client or an api/ service directly.
  // Pages are where features meet, so they may use any feature's public API.
  {
    files: ["src/components/**/*.tsx", "src/app/**/*.tsx"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [deepFeatureImport, noApiInComponents] }],
    },
  },

  // Each feature may import only the features it declares in featureDependencies (like a backend module's
  // allowedDependencies). Its components also never call APIs.
  ...Object.entries(featureDependencies).flatMap(([feature, allowed]) => [
    {
      files: [`src/features/${feature}/**/*.{ts,tsx}`],
      rules: {
        "no-restricted-imports": ["error", { patterns: [deepFeatureImport, onlyAllowedFeatures(feature, allowed)] }],
      },
    },
    {
      files: [`src/features/${feature}/components/**/*.tsx`],
      rules: {
        "no-restricted-imports": [
          "error",
          { patterns: [deepFeatureImport, onlyAllowedFeatures(feature, allowed), noApiInComponents] },
        ],
      },
    },
  ]),

  // shadcn/ui files are vendored from the registry; keep them close to upstream so updates stay easy.
  {
    files: ["src/components/ui/**/*.tsx", "src/hooks/use-mobile.ts"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
    },
  },

  // keycloak-theme/ is a separate Vite project (the Keycloak login theme) with its own tooling.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "keycloak-theme/**"]),
]);

export default eslintConfig;
