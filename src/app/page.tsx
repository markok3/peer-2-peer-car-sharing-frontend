import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HostPromoBanner } from "@/features/hosting";
import { BrowseDirectory, HeaderSearch, HeroSearch, HomeCollections, SearchBar } from "@/features/search";

export default function HomePage() {
  return (
    <>
      <SiteHeader>
        <HeaderSearch />
      </SiteHeader>
      <main>
        <HeroSearch />
        <div className="mx-auto flex max-w-page flex-col gap-16 px-4 pt-12 sm:px-6 lg:px-8">
          <HomeCollections />
          <HostPromoBanner />
          <BrowseDirectory />
          <section aria-labelledby="bottom-search-heading" className="flex flex-col items-center gap-6 text-center">
            <h2 id="bottom-search-heading" className="text-h2">
              Find your next car
            </h2>
            <div className="w-full max-w-4xl text-left">
              <SearchBar />
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
