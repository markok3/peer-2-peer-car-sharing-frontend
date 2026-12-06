"use client";

import { useMemo, useState } from "react";
import { placeholderCars, type CarSummary } from "@/features/listing";
import { defaultSearchFilters, PRICE_MAX, PRICE_MIN, type SearchFilters } from "../models/SearchFilters";

const sorters: Record<SearchFilters["sort"], (a: CarSummary, b: CarSummary) => number> = {
  relevance: () => 0,
  "price-asc": (a, b) => a.pricePerDay - b.pricePerDay,
  "price-desc": (a, b) => b.pricePerDay - a.pricePerDay,
  distance: (a, b) => a.distanceKm - b.distanceKm,
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
};

function matches(car: CarSummary, f: SearchFilters): boolean {
  const [min, max] = f.priceRange;
  if (car.pricePerDay < min || (max < PRICE_MAX && car.pricePerDay > max)) return false;
  if (f.vehicleTypes.length && !f.vehicleTypes.includes(car.vehicleType)) return false;
  if (f.makes.length && !f.makes.includes(car.make)) return false;
  if (f.minSeats && car.seats < f.minSeats) return false;
  if (f.fuel.length && !f.fuel.includes(car.fuel)) return false;
  if (f.transmission !== "any" && car.transmission !== f.transmission) return false;
  if (f.deliveryOnly && !car.deliveryAvailable) return false;
  if (f.instantBookOnly && !car.instantBook) return false;
  if (f.allStarHostOnly && !car.allStarHost) return false;
  return true;
}

/**
 * Search page state: filters, filtered and sorted results, the car hovered in the list or on the map,
 * and the mobile list/map toggle. Filters run over static placeholder cars until the search API exists.
 */
export function useCarSearch() {
  const [filters, setFilters] = useState<SearchFilters>(defaultSearchFilters);
  const [hoveredCarId, setHoveredCarId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const results = useMemo(
    () => placeholderCars.filter((car) => matches(car, filters)).sort(sorters[filters.sort]),
    [filters],
  );

  const update = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const activeCount = [
    filters.priceRange[0] !== PRICE_MIN || filters.priceRange[1] !== PRICE_MAX,
    filters.vehicleTypes.length > 0,
    filters.makes.length > 0,
    filters.minSeats !== null,
    filters.fuel.length > 0,
    filters.transmission !== "any",
    filters.deliveryOnly,
    filters.instantBookOnly,
    filters.allStarHostOnly,
  ].filter(Boolean).length;

  return {
    filters,
    update,
    reset: () => setFilters(defaultSearchFilters),
    activeCount,
    results,
    hoveredCarId,
    setHoveredCarId,
    mobileView,
    setMobileView,
  };
}

export type CarSearch = ReturnType<typeof useCarSearch>;
