"use client";

import type { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFavouriteButton } from "../hooks/useFavouriteButton";
import { FavouriteLoginDialog } from "./FavouriteLoginDialog";

type FavouriteButtonProps = {
  /** The car's listing id. */
  listingId: string;
  /** "Toyota RAV4 2022", for the button's label. */
  label: string;
  className?: string;
};

/**
 * The heart on top of a car photo (cards, map popup, car page). Saves or removes the car at once; a visitor is asked
 * to log in first. Stops the click, so the card's link underneath does not open.
 */
export function FavouriteButton({ listingId, label, className }: FavouriteButtonProps) {
  const favourite = useFavouriteButton(listingId, label);

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    favourite.toggle();
  };

  return (
    <>
      <Button
        type="button"
        variant="overlay"
        size="icon-sm"
        className={cn("rounded-full active:scale-90", className)}
        aria-pressed={favourite.saved}
        aria-label={favourite.saved ? `Remove ${label} from favourites` : `Save ${label} to favourites`}
        title={favourite.saved ? "Remove from favourites" : "Save to favourites"}
        onClick={handleClick}
      >
        <Heart
          className={cn(
            "transition-colors duration-150 ease-standard",
            favourite.saved && "fill-primary text-primary",
          )}
        />
      </Button>
      <FavouriteLoginDialog viewer={favourite.viewer} {...favourite.prompt} />
    </>
  );
}
