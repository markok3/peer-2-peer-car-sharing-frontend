import type { AccountKind } from "@/features/auth";

/** Who is looking and, for a renter, the ids of the cars they saved (to fill in the hearts). */
export type SavedFavourites = {
  /** null for a visitor (or an expired session). */
  viewer: AccountKind | null;
  listingIds: string[];
};
