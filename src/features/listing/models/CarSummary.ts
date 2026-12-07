import type { FuelType } from "./FuelType";
import type { Transmission } from "./Transmission";
import type { VehicleType } from "./VehicleType";

/** A car as shown in cards and search results. Built from a listing with `toCarSummary`. */
export type CarSummary = {
  id: string;
  make: string;
  model: string;
  year: number;
  photos: string[];
  /** Average rating 1 to 5, null for a car without reviews yet. */
  rating: number | null;
  trips: number;
  pricePerDay: number;
  /** Price before a discount; set when the host offers one. */
  originalPricePerDay?: number;
  currency: string;
  city: string;
  distanceKm: number;
  /** Pick-up location. */
  latitude: number;
  longitude: number;
  vehicleType: VehicleType;
  seats: number;
  fuel: FuelType;
  transmission: Transmission;
  allStarHost: boolean;
  deliveryAvailable: boolean;
  instantBook: boolean;
  /** Placeholder map position, 0 to 100 on each axis, until there is a real map. */
  mapPosition: { x: number; y: number };
};
