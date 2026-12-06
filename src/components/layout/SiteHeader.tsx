import type { ReactNode } from "react";
import Link from "next/link";
import { Heart, Menu, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

type SiteHeaderProps = {
  /** Shown between the logo and the menu, e.g. the compact search bar on /search. */
  children?: ReactNode;
  /** Full-width header for screens with a map. */
  fluid?: boolean;
};

/** Top bar: logo, optional centre slot, "Become a host", theme toggle, favourites and the account menu. */
export function SiteHeader({ children, fluid = false }: SiteHeaderProps) {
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
            <Link href="/favorites" aria-label="Favourites">
              <Heart />
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-full pr-2 pl-3" aria-label="Open menu">
                <Menu />
                <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <UserRound className="size-4" />
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link href="/login">Log in</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/signup">Sign up</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/list-your-car">Become a host</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/how-it-works">How it works</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/help">Contact support</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  );
}
