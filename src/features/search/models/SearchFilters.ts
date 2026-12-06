import type { FuelType, Transmission, VehicleType } from "@/features/listing";

export type SortOption = "relevance" | "price-asc" | "price-desc" | "distance" | "rating";

export const sortLabels: Record<SortOption, string> = {
  relevance: "Relevance",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  distance: "Distance away",
  rating: "Highest rated",
};

/** Search page filters. Mirrors the future listing search request. */
export type SearchFilters = {
  sort: SortOption;
  priceRange: [number, number];
  vehicleTypes: VehicleType[];
  makes: string[];
  minSeats: number | null;
  fuel: FuelType[];
  transmission: Transmission | "any";
  deliveryOnly: boolean;
  instantBookOnly: boolean;
  allStarHostOnly: boolean;
};

export const PRICE_MIN = 0;
export const PRICE_MAX = 200;

export const defaultSearchFilters: SearchFilters = {
  sort: "relevance",
  priceRange: [PRICE_MIN, PRICE_MAX],
  vehicleTypes: [],
  makes: [],
  minSeats: null,
  fuel: [],
  transmission: "any",
  deliveryOnly: false,
  instantBookOnly: false,
  allStarHostOnly: false,
};
