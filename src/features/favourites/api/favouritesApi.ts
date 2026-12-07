"use server";

import { auth } from "@/auth";
import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { Favourite } from "../models/Favourite";
import type { SavedFavourites } from "../models/SavedFavourites";

// A renter's saved cars (`/v1/favourites`), backend module `favourites`. Renters only.

/**
 * Who is looking and which cars they saved. Visitors and hosts have no favourites, so only a renter's session calls the
 * API; an expired session counts as a visitor.
 */
export async function getSavedFavourites(): Promise<ApiResult<SavedFavourites>> {
  const session = await auth();
  const viewer = !session?.user || session.error ? null : session.accountKind;
  if (viewer !== "renter") {
    return { ok: true, data: { viewer, listingIds: [] } };
  }
  const result = await callApi<string[]>("/v1/favourites/listing-ids");
  if (!result.ok) {
    return result.error.status === 401 ? { ok: true, data: { viewer: null, listingIds: [] } } : result;
  }
  return { ok: true, data: { viewer, listingIds: result.data } };
}

/** The renter's saved cars, saved last first; paused and delisted cars are marked (`carStatus`). */
export async function getFavourites() {
  return callApi<Favourite[]>("/v1/favourites");
}

/** Saves a listed car. Idempotent. */
export async function saveFavourite(listingId: string) {
  return callApi<Favourite>(`/v1/favourites/${encodeURIComponent(listingId)}`, { method: "PUT" });
}

/** Removes a car from the favourites. Idempotent. */
export async function removeFavourite(listingId: string) {
  return callApi<void>(`/v1/favourites/${encodeURIComponent(listingId)}`, { method: "DELETE" });
}
