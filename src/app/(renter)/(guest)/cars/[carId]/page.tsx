import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentAccount } from "@/features/auth";
import { CarDetailsSkeleton } from "@/features/listing";
import { SearchBar } from "@/features/search";
import { CarPageContent } from "./_components/CarPageContent";

export const metadata: Metadata = {
  title: "Car details",
};

/** Reads the car id and the session (both per request), so it renders inside the page's <Suspense>. */
async function CarDetailsForViewer({ params }: { params: PageProps<"/cars/[carId]">["params"] }) {
  const [{ carId }, account] = await Promise.all([params, getCurrentAccount()]);
  return <CarPageContent carId={carId} viewer={account?.kind ?? null} />;
}

/** The car page: photos, specs, features, rules and the booking box (Turo's vehicle page). */
export default function CarPage({ params }: PageProps<"/cars/[carId]">) {
  return (
    <>
      <SiteHeader>
        <SearchBar variant="compact" className="hidden md:flex" />
      </SiteHeader>
      <main className="mx-auto max-w-page px-4 pt-6 pb-16 sm:px-6 lg:px-8">
        <Suspense fallback={<CarDetailsSkeleton />}>
          <CarDetailsForViewer params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
