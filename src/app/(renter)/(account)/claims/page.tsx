import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ClaimsView } from "@/features/claims";

export const metadata: Metadata = {
  title: "Damage claims",
};

/** Damage claims hosts filed after the renter's trips. Needs a renter login (proxy.ts). */
export default function ClaimsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
        <ClaimsView side="renter" />
      </main>
      <SiteFooter />
    </>
  );
}
