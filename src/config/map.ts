import { env } from "./env";

/** Search map settings (Google Maps JavaScript API). */
export const mapConfig = {
  apiKey: env.googleMapsApiKey,
  /** Needed for Advanced Markers (the price pins). DEMO_MAP_ID works for development. */
  mapId: env.googleMapsMapId,
  /** Where the map opens when the renter has not typed a place, or it was not found. */
  defaultPlace: { latitude: 41.9981, longitude: 21.4314, name: "Skopje" },
  defaultZoom: 13,
  /** A searched place whose box is smaller than this (diagonal, km) is fitted; a larger one (a city) is centred. */
  fitPlaceMaxKm: 8,
  minZoom: 3,
  /** The listing search's largest radius; a wider view is searched up to this distance from its centre. */
  maxSearchRadiusKm: 200,
  /** Radius searched around the place when there is no map (no API key). */
  fallbackRadiusKm: 15,
} as const;
