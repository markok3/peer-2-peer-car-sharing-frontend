import type { ReactNode } from "react";

type MarketingPageProps = {
  /** Usually a `MarketingHero`. */
  hero: ReactNode;
  /** Sections, spaced evenly. */
  children: ReactNode;
};

/** Body of an information page: the hero, then its sections in the page container. */
export function MarketingPage({ hero, children }: MarketingPageProps) {
  return (
    <>
      {hero}
      <div className="mx-auto flex max-w-page flex-col gap-20 px-4 pt-16 sm:px-6 lg:px-8">{children}</div>
    </>
  );
}
