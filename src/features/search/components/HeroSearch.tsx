"use client";

import Image from "next/image";
import type { CollectionCategory } from "@/features/listing";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { heroSlides } from "../data/heroImages";
import { useHeroSearchObserver } from "../hooks/useHeroSearchObserver";
import { useHomeCategory } from "../hooks/useHomeCategory";
import { SearchBar } from "./SearchBar";

/**
 * Home page hero: a photo per category tab that crossfades when the tab changes, the headline,
 * the category tabs and the search bar overlapping its bottom edge.
 */
export function HeroSearch() {
  const { category, setCategory, categories } = useHomeCategory();
  const searchRef = useHeroSearchObserver<HTMLDivElement>();
  const slide = heroSlides[category];

  return (
    <section className="mx-auto max-w-page px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-2xl bg-secondary sm:min-h-[460px]">
        {categories.map(({ value }) => (
          <Image
            key={value}
            src={heroSlides[value].image}
            alt=""
            fill
            priority={value === "all"}
            sizes="(min-width: 1240px) 1240px, 100vw"
            className={cn(
              "-z-10 object-cover transition-opacity duration-500 ease-standard",
              value === category ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-secondary via-secondary/55 to-secondary/40 sm:via-secondary/50 sm:to-secondary/10" />
        <div className="flex flex-col gap-3 p-6 pb-18 text-secondary-foreground sm:p-10 sm:pb-20">
          <p className="w-fit rounded-full bg-secondary/60 px-3 py-1 text-label text-pink-100 backdrop-blur-sm">
            {siteConfig.tagline}
          </p>
          <h1 aria-live="polite" className="max-w-2xl text-h1 md:text-display">
            {slide.headline}
          </h1>
          <p className="max-w-xl text-body-lg text-secondary-foreground/85">
            Thousands of cars shared by people near you, for a day, a weekend or a month.
          </p>
          <Tabs
            value={category}
            onValueChange={(value) => setCategory(value as CollectionCategory)}
            className="-mx-2 mt-2"
          >
            <div className="overflow-x-auto">
              <TabsList variant="line" className="mb-[5px] justify-start" aria-label="Browse by category">
                {categories.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className={cn(
                      "flex-none px-2 text-body text-secondary-foreground/70 sm:px-3 after:bg-secondary-foreground",
                      "hover:text-secondary-foreground data-[state=active]:text-secondary-foreground",
                      "dark:text-secondary-foreground/70 dark:hover:text-secondary-foreground dark:data-[state=active]:text-secondary-foreground",
                    )}
                  >
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          </Tabs>
        </div>
      </div>
      <div ref={searchRef} className="relative z-10 mx-auto -mt-12 max-w-4xl px-2 sm:px-6">
        <SearchBar variant="hero" />
      </div>
    </section>
  );
}
