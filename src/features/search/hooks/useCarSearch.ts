"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { searchListings, toCarSummary, type CarSummary, type ListingSearchResult } from "@/features/listing";
import { unwrap } from "@/lib/api/apiResult";
import { distanceKm, isInBounds, type LatLng } from "@/lib/geo";
import type { ApiError } from "@/models/ApiError";
import { defaultSearchFilters, PRICE_MAX, PRICE_MIN, type SearchFilters } from "../models/SearchFilters";
import type { SearchArea } from "../models/SearchArea";
import { useSearchPlace } from "./useSearchPlace";

const sorters: Record<SearchFilters["sort"], (a: CarSummary, b: CarSummary) => number> = {
  relevance: () => 0,
  "price-asc": (a, b) => a.pricePerDay - b.pricePerDay,
  "price-desc": (a, b) => b.pricePerDay - a.pricePerDay,
  distance: (a, b) => (a.reachKm ?? a.distanceKm) - (b.reachKm ?? b.distanceKm),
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

/** One search: the area in view and whether only cars delivered there count. */
type SearchQuery = { area: SearchArea; delivery: boolean };

type SearchResponse = { query: SearchQuery; cars: CarSummary[] } | { query: SearchQuery; error: ApiError };

/**
 * A search hit as a card. The pin stays at the car's own spot, also for a car that comes to the area (delivered to
 * the searched point, or handed over at an airport in view); `reachKm` says how far the renter goes to get it.
 */
function toResultCar(result: ListingSearchResult, center: LatLng): CarSummary {
  const car = toCarSummary(result.listing, result.distanceKm, result.airport, result.delivery);
  const airportKm = car.airportDelivery ? distanceKm(center, car.airportDelivery) : Infinity;
  return { ...car, reachKm: car.addressDelivery ? 0 : Math.min(car.distanceKm, airportKm) };
}

/**
 * The car is in the area in view, or comes to it: delivered to the searched point (the centre of the view), or
 * handed over at an airport in view. Cars that come from elsewhere stay listed while their pin is off the map.
 */
function isInView(car: CarSummary, area: SearchArea): boolean {
  return (
    isInBounds(car, area.bounds) ||
    !!car.addressDelivery ||
    (!!car.airportDelivery && isInBounds(car.airportDelivery, area.bounds))
  );
}

/** Element id of a result card, so a map pin can scroll its card into view. */
export const resultCardId = (carId: string) => `car-result-${carId}`;

/**
 * Search page state. The map reports the area in view; the cars in it come from the listing search
 * (`GET /listings/search`, centre and radius), narrowed to the map's bounds. Filters and sorting run on those
 * cars in the browser. Also holds the car hovered or selected in the list or on the map, and the mobile list/map
 * toggle.
 */
export function useCarSearch() {
  const router = useRouter();
  const place = useSearchPlace();
  const [filters, setFilters] = useState<SearchFilters>(defaultSearchFilters);
  const [hoveredCarId, setHoveredCarId] = useState<string | null>(null);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  /** The area in view on the map, searched each time the map settles. */
  const [area, setArea] = useState<SearchArea | null>(null);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  // The backend also returns cars that come to the area: delivered to the searched point, or handed over at an
  // airport in view. "Deliver to me" keeps only those (and is answered by the backend); the other filters run on the
  // results in the browser.
  const query = useMemo<SearchQuery | null>(
    () => (area ? { area, delivery: filters.deliveryOnly } : null),
    [area, filters.deliveryOnly],
  );

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    const { area, delivery } = query;
    unwrap(
      searchListings({
        latitude: area.center.latitude,
        longitude: area.center.longitude,
        radiusKm: Math.round(area.radiusKm * 10) / 10,
        ...(delivery && { delivery: true }),
      }),
    )
      .then((found) => found.map((result) => toResultCar(result, area.center)))
      .then(
        (cars) => !cancelled && setResponse({ query, cars }),
        (error: ApiError) => !cancelled && setResponse({ query, error }),
      );
    return () => {
      cancelled = true;
    };
  }, [query]);

  const loading = query === null || response?.query !== query;
  const error = response && "error" in response ? response.error : null;

  const carsInView = useMemo(
    () =>
      response && "cars" in response
        ? response.cars.filter((car) => isInView(car, response.query.area))
        : [],
    [response],
  );
  const results = useMemo(
    () => carsInView.filter((car) => matches(car, filters)).sort(sorters[filters.sort]),
    [carsInView, filters],
  );
  const selectedCar = results.find((car) => car.id === selectedCarId) ?? null;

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

  /** Selects a car from its map pin and scrolls its card into view; `null` closes the selection. */
  const selectCar = (carId: string | null) => {
    setSelectedCarId(carId);
    if (carId) {
      document.getElementById(resultCardId(carId))?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const openCar = (carId: string) => router.push(`/cars/${carId}`);

  /** A pin was clicked: the first click opens its popup, a click on the open car's pin opens the car page. */
  const onPinClick = (carId: string) => {
    if (carId === selectedCar?.id) {
      openCar(carId);
    } else {
      selectCar(carId);
    }
  };

  return {
    place,
    filters,
    update,
    reset: () => setFilters(defaultSearchFilters),
    activeCount,
    results,
    loading,
    /** True until the first search of the page has answered. */
    firstLoad: response === null,
    error,
    hoveredCarId,
    setHoveredCarId,
    selectedCar,
    selectCar,
    onPinClick,
    openCar,
    /** The map settled after loading, a pan or a zoom: search the area in view. */
    onMapAreaChange: setArea,
    mobileView,
    setMobileView,
  };
}

export type CarSearch = ReturnType<typeof useCarSearch>;
