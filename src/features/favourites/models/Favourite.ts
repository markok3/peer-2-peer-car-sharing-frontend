import type { FavouriteCarStatus } from "./FavouriteCarStatus";

/** A car the renter saved (backend `FavouriteResponse`). */
export type Favourite = {
  listingId: string;
  /** "Volkswagen Golf 2019". */
  carName: string | null;
  /** The cover photo's thumbnail; null while it is processing. */
  thumbnailUrl: string | null;
  city: string | null;
  dailyPriceAmount: number;
  dailyPriceCurrency: string;
  carStatus: FavouriteCarStatus;
  savedAt: string;
};
