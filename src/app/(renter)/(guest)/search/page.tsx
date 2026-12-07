import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SearchBar, SearchResultsSkeleton, SearchResultsView } from "@/features/search";

export const metadata: Metadata = {
  title: "Search cars",
};

export default function SearchPage() {
  return (
    <>
      <SiteHeader fluid>
        <SearchBar variant="compact" className="hidden md:flex" />
      </SiteHeader>
      <main>
        {/* The results read the searched place from the URL (useSearchParams), so they render on the client. */}
        <Suspense fallback={<SearchResultsSkeleton />}>
          <SearchResultsView />
        </Suspense>
      </main>
    </>
  );
}
