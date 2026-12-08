import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ResolutionCentreView } from "@/features/claims";

export const metadata: Metadata = {
  title: "Resolution centre",
};

/** Every damage claim about the renter's trips: answer, see the decision, pay (claims v2). */
export default function ResolutionCentrePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
        <ResolutionCentreView side="renter" />
      </main>
      <SiteFooter />
    </>
  );
}
