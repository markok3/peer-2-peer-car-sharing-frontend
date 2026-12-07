"use client";

import { FavouriteButton } from "@/features/favourites";
import { carSummaryName, type CarSummary } from "@/features/listing";

/** The heart on a car card: search puts the favourites feature's button on the listing feature's card. */
export function SaveCarButton({ car }: { car: CarSummary }) {
  return <FavouriteButton listingId={car.id} label={carSummaryName(car)} />;
}
