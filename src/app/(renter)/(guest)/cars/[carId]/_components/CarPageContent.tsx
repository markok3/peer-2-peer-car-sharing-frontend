"use client";

import type { AccountKind } from "@/features/auth";
import { TripBookingCard } from "@/features/booking";
import { FavouriteButton } from "@/features/favourites";
import { KnownDamageSection } from "@/features/inspections";
import { CarDetails } from "@/features/listing";
import { CarReviewsSection } from "@/features/reviews";

type CarPageContentProps = {
  carId: string;
  /** Who is looking (from the session): decides what the booking box offers. */
  viewer: AccountKind | null;
};

/**
 * Where the car page's features meet: the listing feature's car details with the booking box (booking), the save
 * button (favourites), reviews (reviews) and known damage (inspections) put into its slots. The features never import
 * each other for this.
 */
export function CarPageContent({ carId, viewer }: CarPageContentProps) {
  return (
    <CarDetails
      carId={carId}
      bookingBox={(terms) => <TripBookingCard car={terms} viewer={viewer} />}
      photoAction={(carName) => <FavouriteButton listingId={carId} label={carName} />}
      reviews={<CarReviewsSection listingId={carId} />}
      knownDamage={<KnownDamageSection listingId={carId} />}
    />
  );
}
