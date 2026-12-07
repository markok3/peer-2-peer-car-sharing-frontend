import type { AppearanceOptions } from "@stripe/connect-js";

// Stripe's embedded Connect components styled with the Midnight Pink tokens (src/app/globals.css). Stripe needs plain
// colours, so the hex values written next to the oklch tokens are copied here (the same as the card fields in
// features/payments/provider/stripe/stripeAppearance.ts); keep them in step when the theme changes.

const shared = {
  fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif",
  fontSizeBase: "14px",
  borderRadius: "10px",
  buttonBorderRadius: "10px",
  formBorderRadius: "10px",
  overlayBorderRadius: "16px",
  spacingUnit: "10px",
};

export function connectAppearance(dark: boolean): AppearanceOptions {
  return {
    overlays: "dialog",
    variables: dark
      ? {
          ...shared,
          colorPrimary: "#ef76bf",
          colorBackground: "#191a39",
          colorText: "#f8fafc",
          colorSecondaryText: "#94a3b8",
          colorBorder: "#6b6f92",
          colorDanger: "#f87171",
          buttonPrimaryColorBackground: "#ef76bf",
          buttonPrimaryColorBorder: "#ef76bf",
          buttonPrimaryColorText: "#1e1b4b",
          formHighlightColorBorder: "#fea6d8",
          formAccentColor: "#ef76bf",
          actionPrimaryColorText: "#fea6d8",
        }
      : {
          ...shared,
          colorPrimary: "#d746a4",
          colorBackground: "#ffffff",
          colorText: "#0f172a",
          colorSecondaryText: "#475569",
          colorBorder: "#7d8ba1",
          colorDanger: "#dc2626",
          buttonPrimaryColorBackground: "#d746a4",
          buttonPrimaryColorBorder: "#d746a4",
          buttonPrimaryColorText: "#ffffff",
          formHighlightColorBorder: "#b52f87",
          formAccentColor: "#d746a4",
          actionPrimaryColorText: "#b52f87",
        },
  };
}

export const connectFonts = [
  { cssSrc: "https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&display=swap" },
];
