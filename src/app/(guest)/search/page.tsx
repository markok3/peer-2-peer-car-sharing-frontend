import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SearchBar, SearchResultsView } from "@/features/search";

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
        <SearchResultsView />
      </main>
    </>
  );
}
