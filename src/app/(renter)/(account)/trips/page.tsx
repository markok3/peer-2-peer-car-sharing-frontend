import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MyTrips } from "@/features/booking";

export const metadata: Metadata = {
  title: "Trips",
};

/** The renter's trips: upcoming and past. */
export default function TripsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
        <MyTrips />
      </main>
      <SiteFooter />
    </>
  );
}
