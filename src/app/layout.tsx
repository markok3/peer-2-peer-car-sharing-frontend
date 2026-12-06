import type { Metadata } from "next";
import { Onest } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

// Onest is the only typeface: headings, body and UI. Cyrillic subsets included.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "Peer-to-peer car sharing",
  description: "Rent cars from people near you, or earn from your own.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={onest.variable} suppressHydrationWarning>
      <body className="min-h-dvh">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
