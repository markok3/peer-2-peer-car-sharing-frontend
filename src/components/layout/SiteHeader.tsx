import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RenterAccountMenu, RenterAccountMenuButton } from "@/features/renters/server";
import { SupportUnreadBadge } from "@/features/support";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { RenterRestrictionStrip } from "./RenterRestrictionStrip";
import { ThemeToggle } from "./ThemeToggle";

type SiteHeaderProps = {
  /** Shown between the logo and the menu, e.g. the compact search bar on /search. */
  children?: ReactNode;
  /** Full-width header for screens with a map. */
  fluid?: boolean;
  /** Show a suspended or terminated renter why and where to appeal (not on the appeal page itself). */
  restrictionNotice?: boolean;
};

/** Top bar of the renter site: logo, optional centre slot, "Become a host", theme toggle, favourites and the renter account menu. The host portal has its own layout (app/host). */
export function SiteHeader({ children, fluid = false, restrictionNotice = true }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div
        className={cn(
          "mx-auto flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-8",
          !fluid && "max-w-page",
        )}
      >
        <BrandLogo className="shrink-0" />
        <div className="flex min-w-0 flex-1 justify-center">{children}</div>
        <nav className="flex shrink-0 items-center gap-1">
          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <Link href="/list-your-car">Become a host</Link>
          </Button>
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/favourites" aria-label="Favourites">
              <Heart />
            </Link>
          </Button>
          <Suspense fallback={<RenterAccountMenuButton disabled />}>
            <RenterAccountMenu supportBadge={<SupportUnreadBadge className="ml-auto" />} />
          </Suspense>
        </nav>
      </div>
      {restrictionNotice && (
        <Suspense fallback={null}>
          <RenterRestrictionStrip fluid={fluid} />
        </Suspense>
      )}
    </header>
  );
}
