import type { GeoBounds, LatLng } from "@/lib/geo";

/**
 * The part of the map the renter is looking at. The listing search takes a centre and a radius, so the radius
 * reaches the view's corners and results are then narrowed to the bounds.
 */
export type SearchArea = {
  center: LatLng;
  radiusKm: number;
  bounds: GeoBounds;
};
