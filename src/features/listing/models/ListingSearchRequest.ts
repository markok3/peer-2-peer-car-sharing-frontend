import type { BodyTypeCode, FuelTypeCode, TransmissionCode } from "./ListingEnums";

/** Query of `GET /v1/listings/search` (backend `ListingSearchRequest`): active listings near a point. Give both dates or neither. */
export type ListingSearchRequest = {
  latitude: number;
  longitude: number;
  /** Kilometres, above 0 and at most 200; the backend defaults to 10. */
  radiusKm?: number;
  /** ISO dates (yyyy-MM-dd): only cars free for the whole period. */
  startDate?: string;
  endDate?: string;
  bodyType?: BodyTypeCode;
  transmission?: TransmissionCode;
  fuelType?: FuelTypeCode;
  minSeats?: number;
  maxDailyPrice?: number;
  /** "Deliver to me": only cars the host brings to the searched point, and cars handed over at an airport there. */
  delivery?: boolean;
};
