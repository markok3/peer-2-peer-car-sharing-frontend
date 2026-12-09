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
  /** Extra mileage v1: the allowance and the fee per extra km; left out, the car keeps what it has. */
  mileage?: ChangeMileageRequest;
};

/** Backend `ChangeMileageRequest` (extra mileage v1): `dailyMileageLimit: null` for unlimited, then no fee. */
export type ChangeMileageRequest = {
  dailyMileageLimit: number | null;
  extraKmFee: Money | null;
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
