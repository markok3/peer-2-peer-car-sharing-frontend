import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { LicenseCheckCard } from "@/features/renters";

export const metadata: Metadata = {
  title: "Driver's license",
};

/**
 * The renter's driver's license, checked automatically by the ID verification provider. The provider sends the renter
 * back here; the card then waits for its decision.
 */
export default function LicenseVerificationPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 pt-8 pb-16 sm:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2">Driver&apos;s license</h1>
          <p className="text-body text-muted-foreground">You need a verified license to book a car.</p>
        </div>
        <LicenseCheckCard />
      </main>
      <SiteFooter />
    </>
  );
}
