import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FavouritesView } from "@/features/favourites";

export const metadata: Metadata = {
  title: "Favourites",
};

/** The renter's saved cars. Needs a renter login (proxy.ts). */
export default function FavouritesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-page px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <FavouritesView />
      </main>
      <SiteFooter />
    </>
  );
}
