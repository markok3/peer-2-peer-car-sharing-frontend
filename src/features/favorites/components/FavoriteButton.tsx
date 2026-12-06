"use client";

import type { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFavoriteToggle } from "../hooks/useFavoriteToggle";

type FavoriteButtonProps = {
  label: string;
  className?: string;
};

/** Heart button on top of a car photo. */
export function FavoriteButton({ label, className }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavoriteToggle();

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  };

  return (
    <Button
      type="button"
      variant="overlay"
      size="icon-sm"
      className={cn("rounded-full", className)}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
      onClick={handleClick}
    >
      <Heart className={cn(isFavorite && "fill-primary text-primary")} />
    </Button>
  );
}
