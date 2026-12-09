import type { CarBookingTerms } from "./CarBookingTerms";
import type { PublicDelivery } from "./Delivery";
import type { PublicHost } from "./PublicListing";

export type CarSpecKind = "seats" | "doors" | "fuel" | "transmission" | "body";
export type CarRuleKind = "smoking" | "pets" | "age" | "license" | "mileage";

/** A photo on the car page: the large variant for the gallery viewer, a medium one for the page. */
export type CarDetailsPhoto = { src: string; large: string };

/** The car page, built from a public listing by `toCarDetails`: only what the listing API provides. */
export type CarDetails = {
  id: string;
  /** "Toyota RAV4" */
  title: string;
  /** "Toyota RAV4 2022" */
  name: string;
  year: number;
  bodyType: string | null;
  city: string;
  /**
   * The approximate pick-up area (a point near the spot and a radius containing it); the exact spot comes with a
   * confirmed trip. Null when the listing has no location.
   */
  area: { latitude: number; longitude: number; radiusMeters: number } | null;
  photos: CarDetailsPhoto[];
  specs: { kind: CarSpecKind; label: string }[];
  description: string | null;
  featureGroups: { title: string; features: string[] }[];
  /** `allowed`: false for a "No ..." rule (no smoking, no pets). */
  rules: { kind: CarRuleKind; allowed: boolean; title: string; description: string }[];
  /** "Hosted by": first name and photo; null until the backend knows the host's profile. */
  host: PublicHost | null;
  /** How the host delivers the car: to addresses within a radius, and at airports. */
  delivery: PublicDelivery;
  /** Null when the listing has no price or availability (not bookable). */
  booking: CarBookingTerms | null;
};
