"use client";

import { cn } from "@/lib/utils";
import { useHeroSearchVisibility } from "../hooks/useHeroSearchVisibility";
import { SearchBar } from "./SearchBar";

/** Compact search bar for the home page header. It slides in once the hero search bar has scrolled away. */
export function HeaderSearch() {
  const heroSearchVisible = useHeroSearchVisibility();

  return (
    <div
      aria-hidden={heroSearchVisible}
      inert={heroSearchVisible}
      className={cn(
        "hidden w-full justify-center transition duration-300 ease-standard md:flex",
        heroSearchVisible ? "pointer-events-none -translate-y-2 opacity-0" : "translate-y-0 opacity-100",
      )}
    >
      <SearchBar variant="compact" />
    </div>
  );
}
