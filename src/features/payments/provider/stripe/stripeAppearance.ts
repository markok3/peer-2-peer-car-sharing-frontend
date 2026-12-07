import type { Appearance, CssFontSource } from "@stripe/stripe-js";

// Stripe Elements styled with the Midnight Pink tokens (src/app/globals.css). Stripe needs plain colours, so the hex
// values written next to the oklch tokens are copied here; keep them in step when the theme changes.

const shared: Appearance["variables"] = {
  fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif",
  fontSizeBase: "14px",
  borderRadius: "10px",
  spacingUnit: "4px",
  focusBoxShadow: "none",
};

export function stripeAppearance(dark: boolean): Appearance {
  return {
    theme: dark ? "night" : "stripe",
    labels: "above",
    variables: dark
      ? {
          ...shared,
          colorPrimary: "#ef76bf",
          colorBackground: "#191a39",
          colorText: "#f8fafc",
          colorTextSecondary: "#94a3b8",
          colorDanger: "#f87171",
        }
      : {
          ...shared,
          colorPrimary: "#b52f87",
          colorBackground: "#ffffff",
          colorText: "#0f172a",
          colorTextSecondary: "#475569",
          colorDanger: "#dc2626",
        },
    rules: {
      ".Input": { border: `1px solid ${dark ? "#6b6f92" : "#7d8ba1"}`, boxShadow: "none" },
      ".Input:focus": { borderColor: dark ? "#fea6d8" : "#b52f87", boxShadow: `0 0 0 3px ${dark ? "#3a1330" : "#fef2f8"}` },
      ".Label": { fontWeight: "500" },
    },
  };
}

export const stripeFonts: CssFontSource[] = [
  { cssSrc: "https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&display=swap" },
];
