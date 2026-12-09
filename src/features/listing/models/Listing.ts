import type {
  AdvanceNotice,
  BookingMode,
  BodyTypeCode,
  CarUsage,
  FeatureCode,
  FuelTypeCode,
  ListingRemovalReason,
  ListingStatus,
  ListingStepCode,
  MonthlySharingTarget,
  OdometerRange,
  SharingGoal,
  TransmissionCode,
} from "./ListingEnums";
import type { ListingDelivery } from "./Delivery";

export type Money = { amount: number; currency: string };
/**
 * Backend `LocationDto`: the car's pick-up spot. The point is the host's pin; `pickupInstructions` tell renters how to
 * find the car there (shown to them only once a trip is confirmed).
 */
export type ListingLocation = {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  pickupInstructions: string | null;
};

export type CarPhoto = {
  imageId: string;
  /** False while Media is still processing the image; the URLs are then null. */
  processed: boolean;
  thumbnailUrl: string | null;
  smallUrl: string | null;
  mediumUrl: string | null;
  largeUrl: string | null;
};

/** Backend `ListingResponse`. While a listing is in progress, the parts of steps not done yet are null. */
export type Listing = {
  id: string;
  hostId: string;
  status: ListingStatus;
  car: { make: string; model: string; year: number; vin: string | null; transmission: TransmissionCode } | null;
  condition: { odometer: OdometerRange; cleanTitle: boolean } | null;
  location: ListingLocation | null;
  sharingGoals: SharingGoal[];
  carUsage: CarUsage | null;
  monthlySharingTarget: MonthlySharingTarget | null;
  availability: {
    advanceNotice: AdvanceNotice;
    minTripDays: number;
    maxTripDays: number;
    bookingMode: BookingMode;
  } | null;
  dailyPrice: Money | null;
  rentalTerms: {
    minAge: number;
    minLicenseYears: number;
    dailyMileageLimit: number | null;
    /** Extra mileage v1: what renters pay per km over the allowance; null with unlimited kilometres. */
    extraKmFee: Money | null;
    smokingAllowed: boolean;
    petsAllowed: boolean;
  };
  specs: { plate: string; bodyType: BodyTypeCode; fuelType: FuelTypeCode; seats: number; doors: number } | null;
  features: FeatureCode[];
  description: string | null;
  photos: CarPhoto[];
  safetyStandards: { version: string; acknowledgedOn: string } | null;
  completedSteps: ListingStepCode[];
  nextStep: ListingStepCode | null;
  requiredSafetyStandardsVersion: string;
  /** How the host delivers the car (delivery v1). */
  delivery: ListingDelivery;
  /** Security deposit v1: what renters hold on their card for this car; null for none. */
  securityDeposit: Money | null;
  /** Why our team removed the car, while it is `REMOVED` (support v6). */
  removal: { reason: ListingRemovalReason; statement: string; removedAt: string } | null;
};
