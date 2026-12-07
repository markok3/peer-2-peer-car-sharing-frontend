import type { BodyTypeCode, FuelTypeCode, ListingOrder } from "./ListingEnums";

/** Filters shared by browsing listings and listing their cities. Empty filters are left out. */
export type ListingFilter = {
  /** Any of these body types. */
  bodyTypes?: BodyTypeCode[];
  /** Any of these fuel types. */
  fuelTypes?: FuelTypeCode[];
  minSeats?: number;
};

/** Query of `GET /v1/listings/browse` (backend `ListingBrowseRequest`): active listings without a location. */
export type ListingBrowseRequest = ListingFilter & {
  /** Compared without case. */
  city?: string;
  /** Backend default NEWEST. */
  sort?: ListingOrder;
  /** 1 to 50, backend default 12. */
  limit?: number;
};

/** Query of `GET /v1/listings/cities` (backend `ListingCitiesRequest`). */
export type ListingCitiesRequest = ListingFilter & {
  /** 1 to 100, backend default 10. */
  limit?: number;
};
