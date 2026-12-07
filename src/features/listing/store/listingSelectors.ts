import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import { collectionCategory } from "../data/collectionCategories";
import type { CarCollection, CollectionCategory } from "../models/CarCollection";
import type { HomeCollections } from "../models/HomeCollections";
import type { PublicListing } from "../models/PublicListing";
import { toCarDetails } from "../models/toCarDetails";
import { toCarSummary } from "../models/toCarSummary";

export const selectCurrentListing = (state: RootState) => state.listing.current;
export const selectMyListings = (state: RootState) => state.listing.mine;
export const selectListingBusy = (state: RootState) => state.listing.busy;
export const selectListingError = (state: RootState) => state.listing.error;

/** Listings the host has not finished yet, newest first: offered for resuming. */
export const selectListingsInProgress = createSelector([selectMyListings], (mine) =>
  (mine ?? []).filter((listing) => listing.status === "IN_PROGRESS"),
);

export const selectCompletedListingSteps = createSelector(
  [selectCurrentListing],
  (listing) => new Set(listing?.completedSteps ?? []),
);

type HomeRow = { key: string; title: string; listings: PublicListing[] };

/** City rows need at least this many cars; a row of one card looks unfinished. */
const MIN_CITY_ROW_CARS = 2;

function homeRows(category: CollectionCategory, data: HomeCollections): HomeRow[] {
  const { noun } = collectionCategory(category);
  const capitalized = noun.charAt(0).toUpperCase() + noun.slice(1);
  return [
    { key: "newest", title: `Newly added ${noun}`, listings: data.newest },
    ...data.byCity
      .filter(({ listings }) => listings.length >= MIN_CITY_ROW_CARS)
      .map(({ city, listings }) => ({ key: `city-${city.toLowerCase()}`, title: `${capitalized} in ${city}`, listings })),
    { key: "lowest-price", title: `Best value ${noun}`, listings: data.lowestPrice },
  ];
}

/**
 * Selector factory (one per component): the home page rows of a category as car cards. Empty rows, and rows with the
 * same cars as a row above them (few listings yet), are left out.
 */
export const makeSelectHomeCollections = () =>
  createSelector(
    [(state: RootState) => state.listing.home, (_state: RootState, category: CollectionCategory) => category],
    (home, category) => {
      const entry = home[category];
      const seen = new Set<string>();
      const collections: CarCollection[] = entry?.data
        ? homeRows(category, entry.data)
            .filter(({ listings }) => {
              const cars = listings.map((listing) => listing.id).sort().join();
              if (!cars || seen.has(cars)) return false;
              seen.add(cars);
              return true;
            })
            .map(({ key, title, listings }) => ({
              id: `${category}-${key}`,
              title,
              priceUnit: "day" as const,
              cars: listings.map((listing) => toCarSummary(listing)),
            }))
        : [];
      return { status: entry?.status ?? "idle", error: entry?.error ?? null, collections };
    },
  );

/**
 * Selector factory (one per car page): the car page of a listing. `notFound` when the API answered 404 (the car is
 * not listed, or no longer).
 */
export const makeSelectCarDetails = () =>
  createSelector(
    [(state: RootState) => state.listing.details, (_state: RootState, listingId: string) => listingId],
    (details, listingId) => {
      // `details` can be missing in a store created before this key existed (a tab kept open across a hot reload).
      const entry = details?.[listingId];
      return {
        status: entry?.status ?? "idle",
        error: entry?.error ?? null,
        notFound: entry?.status === "failed" && entry.error?.status === 404,
        car: entry?.data ? toCarDetails(entry.data) : null,
      };
    },
  );
