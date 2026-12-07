import type { GeoBounds, LatLng } from "@/lib/geo";

/** A place the renter typed in "Where", found by the geocoder. */
export type Place = LatLng & {
  /** Display name, e.g. "Skopje, North Macedonia". */
  name: string;
  /** The place's extent (a city's outline box), when the geocoder knows it. */
  bounds?: GeoBounds;
};
