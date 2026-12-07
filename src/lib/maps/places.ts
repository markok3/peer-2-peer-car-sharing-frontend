import type { GeoBounds, LatLng } from "@/lib/geo";

/** One Google Places (New) autocomplete suggestion, as the list shows it. */
export type PlaceSuggestion = {
  placeId: string;
  /** "Partizanska 12" or "Skopje". */
  mainText: string;
  /** "Skopje, North Macedonia". */
  secondaryText: string;
  /** The whole line, "Partizanska 12, Skopje, North Macedonia". */
  text: string;
  prediction: google.maps.places.PlacePrediction;
};

/** A place the person chose from the suggestions, with what Places knows of it. */
export type PickedPlace = {
  placeId: string;
  /** The suggestion's whole line, put back in the input. */
  label: string;
  formattedAddress: string;
  point: LatLng;
  /** The place's extent (a city's or an airport's box); null for a single address. */
  bounds: GeoBounds | null;
  /** Street and number, when the place is an address ("Partizanska 12"). */
  street: string | null;
  /** The town or city it is in. */
  city: string | null;
};

/** Which suggestions to offer: anything (search) or street addresses (where a car is parked). */
export type PlaceKind = "any" | "address";

/** Places (New) primary types for each kind; "any" sends none. At most five, from Table A or B. */
export const placeTypesOf: Record<PlaceKind, string[] | undefined> = {
  any: undefined,
  address: ["street_address", "premise", "subpremise", "route", "street_number"],
};

export const placeFields = ["location", "viewport", "addressComponents", "formattedAddress", "displayName"];

export function toSuggestion(prediction: google.maps.places.PlacePrediction): PlaceSuggestion {
  return {
    placeId: prediction.placeId,
    mainText: prediction.mainText?.text ?? prediction.text.text,
    secondaryText: prediction.secondaryText?.text ?? "",
    text: prediction.text.text,
    prediction,
  };
}

function component(place: google.maps.places.Place, ...types: string[]): string | null {
  for (const type of types) {
    const found = place.addressComponents?.find((part) => part.types.includes(type));
    if (found?.longText) return found.longText;
  }
  return null;
}

/** Street and number as people write them where the place is: the formatted address's first part when it names the street. */
function streetOf(place: google.maps.places.Place): string | null {
  const route = component(place, "route");
  if (!route) return null;
  const firstPart = place.formattedAddress?.split(",")[0]?.trim();
  if (firstPart && firstPart.includes(route)) return firstPart;
  const number = component(place, "street_number");
  return number ? `${route} ${number}` : route;
}

/** Reads a place after `fetchFields(placeFields)`. */
export function toPickedPlace(place: google.maps.places.Place, suggestion: PlaceSuggestion): PickedPlace | null {
  const location = place.location;
  if (!location) return null;
  const viewport = place.viewport;
  return {
    placeId: suggestion.placeId,
    label: suggestion.text,
    formattedAddress: place.formattedAddress ?? suggestion.text,
    point: { latitude: location.lat(), longitude: location.lng() },
    bounds: viewport
      ? {
          west: viewport.getSouthWest().lng(),
          south: viewport.getSouthWest().lat(),
          east: viewport.getNorthEast().lng(),
          north: viewport.getNorthEast().lat(),
        }
      : null,
    street: streetOf(place),
    city: component(place, "locality", "postal_town", "administrative_area_level_2", "administrative_area_level_1"),
  };
}

/** Google Maps directions to a point, for "Directions" links (opens the app on phones). */
export function directionsUrl(point: LatLng): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}`;
}

/** Metres one screen pixel covers at a zoom level and latitude (Web Mercator). */
export function metersPerPixel(zoom: number, latitude: number): number {
  return (156543.03392 * Math.cos((latitude * Math.PI) / 180)) / 2 ** zoom;
}
