import type {
  AdvanceNotice,
  BookingMode,
  BodyTypeCode,
  CarUsage,
  FeatureCode,
  FuelTypeCode,
  MonthlySharingTarget,
  OdometerRange,
  SharingGoal,
  TransmissionCode,
} from "./ListingEnums";
import type { ListingLocation, Money } from "./Listing";

/** Backend `DescribeCarRequest` (step "Your car"). */
export type DescribeCarRequest = {
  location: ListingLocation;
  vin: string | null;
  make: string;
  model: string;
  year: number;
  transmission: TransmissionCode;
  odometer: OdometerRange;
  cleanTitle: boolean;
};

/** Backend `SetGoalsRequest`. */
export type SetGoalsRequest = { goals: SharingGoal[]; carUsage: CarUsage };

/** Backend `SetMonthlyTripsRequest`. */
export type SetMonthlyTripsRequest = { target: MonthlySharingTarget };

/** Backend `SetAvailabilityRequest`. */
export type SetAvailabilityRequest = {
  advanceNotice: AdvanceNotice;
  minTripDays: number;
  maxTripDays: number;
  dailyPrice: Money;
  bookingMode: BookingMode;
};

/** Backend `DescribeVehicleRequest`. */
export type DescribeVehicleRequest = {
  plate: string;
  bodyType: BodyTypeCode;
  fuelType: FuelTypeCode;
  seats: number;
  doors: number;
  features: FeatureCode[];
  description: string | null;
};
