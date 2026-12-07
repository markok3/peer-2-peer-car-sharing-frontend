"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { ImagePlaceholder } from "@/components/media/ImagePlaceholder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Favourite } from "../models/Favourite";

type FavouriteCardProps = {
  favourite: Favourite;
  onRemove: (favourite: Favourite) => void;
};

const unavailableLabel = {
  PAUSED: "Not available right now",
  DELISTED: "No longer listed",
} as const;

/**
 * A saved car on the Favourites page: photo, name, city and price per day, and a filled heart to remove it. A car the
 * host paused or delisted is dimmed and marked, and has no link (its car page is gone).
 */
export function FavouriteCard({ favourite, onRemove }: FavouriteCardProps) {
  const name = favourite.carName ?? "Car";
  const listed = favourite.carStatus === "LISTED";

  return (
    <article className="group/card relative flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow duration-150 ease-standard hover:shadow-md">
      <div className={cn("relative aspect-[3/2] overflow-hidden bg-muted", !listed && "opacity-60 grayscale")}>
        {favourite.thumbnailUrl ? (
          // Media already serves resized WebP variants: no Next.js image optimizer (see CarPhoto).
          <Image
            src={favourite.thumbnailUrl}
            alt={name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 ease-standard group-hover/card:scale-105"
          />
        ) : (
          <ImagePlaceholder label="No photos yet" />
        )}
      </div>
      {favourite.carStatus !== "LISTED" && (
        <Badge variant="neutral-soft" className="absolute top-3 left-3 z-20">
          {unavailableLabel[favourite.carStatus]}
        </Badge>
      )}
      <Button
        type="button"
        variant="overlay"
        size="icon-sm"
        className="absolute top-2 right-2 z-20 rounded-full active:scale-90"
        aria-pressed
        aria-label={`Remove ${name} from favourites`}
        title="Remove from favourites"
        onClick={() => onRemove(favourite)}
      >
        <Heart className="fill-primary text-primary" />
      </Button>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-label font-semibold">
          {listed ? (
            // Stretched link: the whole card opens the car page; the heart stays clickable above it.
            <Link
              href={`/cars/${favourite.listingId}`}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        {favourite.city && (
          <p className="flex items-center gap-1.5 text-body-sm text-muted-foreground">
            <MapPin className="size-4" /> {favourite.city}
          </p>
        )}
        <p className={cn("mt-auto pt-2 text-right text-price tabular-nums", !listed && "text-muted-foreground")}>
          {formatPrice(favourite.dailyPriceAmount, favourite.dailyPriceCurrency)}
          <span className="text-body-sm font-normal text-muted-foreground"> / day</span>
        </p>
      </div>
    </article>
  );
}
