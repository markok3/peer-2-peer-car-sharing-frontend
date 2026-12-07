import type { GeoBounds } from "@/lib/geo";
import type { PickedPlace } from "@/lib/maps/places";
import type { Place } from "./Place";

const round = (value: number) => String(Math.round(value * 1e6) / 1e6);

function numbers(text: string | null, count: number): number[] | null {
  if (!text) return null;
  const values = text.split(",").map(Number);
  return values.length === count && values.every(Number.isFinite) ? values : null;
}

/**
 * The chosen "Where" suggestion in the /search URL: `lat`, `lng` and the place's extent `bounds=west,south,east,north`
 * next to `location` (its name), so the results map goes there without looking the text up again.
 */
export const placeSearchParams = {
  write(params: URLSearchParams, place: PickedPlace) {
    params.set("lat", round(place.point.latitude));
    params.set("lng", round(place.point.longitude));
    if (place.bounds) {
      const { west, south, east, north } = place.bounds;
      params.set("bounds", [west, south, east, north].map(round).join(","));
    }
  },

  /** The place in the URL, or null when it has no valid point (then the name is looked up). */
  read(params: URLSearchParams, name: string): Place | null {
    const point = numbers(`${params.get("lat")},${params.get("lng")}`, 2);
    if (!point || Math.abs(point[0]) > 90 || Math.abs(point[1]) > 180) return null;
    const box = numbers(params.get("bounds"), 4);
    const bounds: GeoBounds | undefined = box ? { west: box[0], south: box[1], east: box[2], north: box[3] } : undefined;
    return { latitude: point[0], longitude: point[1], name, bounds };
  },
};
