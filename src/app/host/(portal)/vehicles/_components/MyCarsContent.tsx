"use client";

import { DelistTripsWarning } from "@/features/booking";
import { MyListings } from "@/features/listing";

/** My cars with booking's count of the trips a delisting would cancel in the Delist dialog (car removal v1). */
export function MyCarsContent() {
  return <MyListings delistWarning={(listingId) => <DelistTripsWarning listingId={listingId} />} />;
}
