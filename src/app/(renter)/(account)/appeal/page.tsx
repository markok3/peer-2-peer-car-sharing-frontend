import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getMyRenterRestriction } from "@/features/renters/server";
import { AppealView, NewCaseSkeleton } from "@/features/support";

export const metadata: Metadata = {
  title: "Appeal",
};

async function RenterAppeal() {
  return <AppealView side="renter" restriction={await getMyRenterRestriction()} />;
}

/** Appeal our team's suspension or termination of the renter's account. Needs a renter login (proxy.ts). */
export default function AppealPage() {
  return (
    <>
      <SiteHeader restrictionNotice={false} />
      <main className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<NewCaseSkeleton />}>
          <RenterAppeal />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
