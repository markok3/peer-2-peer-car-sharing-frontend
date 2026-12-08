// Backend enums of the Listing module (`listing.domain.enums`), with the labels hosts see.

/** `REMOVED`: our team took the car off the platform (support v6); only our team can restore it. */
export type ListingStatus = "IN_PROGRESS" | "SUBMITTED" | "ACTIVE" | "PAUSED" | "DELISTED" | "REMOVED";
export type ListingStepCode =
  | "CAR"
  | "GOALS"
  | "MONTHLY_TRIPS"
  | "AVAILABILITY"
  | "VEHICLE_DETAILS"
  | "PHOTOS"
  | "SAFETY_STANDARDS";
export type BodyTypeCode = "SEDAN" | "HATCHBACK" | "ESTATE" | "SUV" | "COUPE" | "CONVERTIBLE" | "MINIVAN" | "VAN" | "PICKUP";
export type FuelTypeCode = "PETROL" | "DIESEL" | "HYBRID" | "PLUG_IN_HYBRID" | "ELECTRIC" | "LPG";
export type TransmissionCode = "MANUAL" | "AUTOMATIC";
/** How browsed listings are ordered (backend `ListingOrder`). */
export type ListingOrder = "NEWEST" | "LOWEST_PRICE";
export type FeatureCode =
  | "AIR_CONDITIONING"
  | "GPS"
  | "BLUETOOTH"
  | "APPLE_CARPLAY"
  | "ANDROID_AUTO"
  | "CRUISE_CONTROL"
  | "PARKING_SENSORS"
  | "REVERSING_CAMERA"
  | "HEATED_SEATS"
  | "CHILD_SEAT"
  | "ISOFIX"
  | "PET_FRIENDLY"
  | "ROOF_RACK"
  | "TOW_BAR"
  | "WINTER_TIRES"
  | "SKI_RACK";
export type OdometerRange = "UNDER_50K" | "FROM_50K_TO_100K" | "FROM_100K_TO_150K" | "FROM_150K_TO_200K" | "OVER_200K";
export type SharingGoal =
  | "EARN_EXTRA_INCOME"
  | "COVER_CAR_PAYMENTS"
  | "BUILD_A_BUSINESS"
  | "CAR_SITS_IDLE"
  | "HELP_PEOPLE_GET_AROUND";
export type CarUsage = "NEVER" | "A_FEW_TIMES_A_MONTH" | "A_FEW_TIMES_A_WEEK" | "DAILY";
export type MonthlySharingTarget = "UP_TO_5_DAYS" | "FROM_6_TO_15_DAYS" | "MORE_THAN_15_DAYS";
export type AdvanceNotice = "ONE_HOUR" | "THREE_HOURS" | "SIX_HOURS" | "TWELVE_HOURS" | "ONE_DAY" | "TWO_DAYS";
/** How renters book a car: confirmed at once, or the host accepts or declines each request. */
export type BookingMode = "INSTANT" | "REQUEST";

export const listingStatusLabels: Record<ListingStatus, string> = {
  IN_PROGRESS: "In progress",
  SUBMITTED: "Submitted",
  ACTIVE: "Listed",
  PAUSED: "Paused",
  DELISTED: "Delisted",
  REMOVED: "Removed by us",
};

/** Why our team removed a car (backend `ListingRemovalReason`). */
export type ListingRemovalReason = "UNSAFE_CAR" | "MISLEADING_LISTING" | "FRAUD" | "POLICY_BREACH" | "OTHER";

export const listingRemovalReasonLabels: Record<ListingRemovalReason, string> = {
  UNSAFE_CAR: "The car may not be safe",
  MISLEADING_LISTING: "The listing misleads renters",
  FRAUD: "Suspected fraud",
  POLICY_BREACH: "A breach of our rules",
  OTHER: "Another reason",
};

export const bodyTypeLabels: Record<BodyTypeCode, string> = {
  SEDAN: "Sedan",
  HATCHBACK: "Hatchback",
  ESTATE: "Estate",
  SUV: "SUV",
  COUPE: "Coupe",
  CONVERTIBLE: "Convertible",
  MINIVAN: "Minivan",
  VAN: "Van",
  PICKUP: "Pickup",
};

export const fuelTypeLabels: Record<FuelTypeCode, string> = {
  PETROL: "Petrol",
  DIESEL: "Diesel",
  HYBRID: "Hybrid",
  PLUG_IN_HYBRID: "Plug-in hybrid",
  ELECTRIC: "Electric",
  LPG: "LPG",
};

export const transmissionLabels: Record<TransmissionCode, string> = {
  AUTOMATIC: "Automatic",
  MANUAL: "Manual",
};

export const featureLabels: Record<FeatureCode, string> = {
  AIR_CONDITIONING: "Air conditioning",
  GPS: "GPS",
  BLUETOOTH: "Bluetooth",
  APPLE_CARPLAY: "Apple CarPlay",
  ANDROID_AUTO: "Android Auto",
  CRUISE_CONTROL: "Cruise control",
  PARKING_SENSORS: "Parking sensors",
  REVERSING_CAMERA: "Backup camera",
  HEATED_SEATS: "Heated seats",
  CHILD_SEAT: "Child seat",
  ISOFIX: "ISOFIX",
  PET_FRIENDLY: "Pet friendly",
  ROOF_RACK: "Roof rack",
  TOW_BAR: "Tow bar",
  WINTER_TIRES: "Winter tires",
  SKI_RACK: "Ski rack",
};

export const odometerLabels: Record<OdometerRange, string> = {
  UNDER_50K: "Under 50,000 km",
  FROM_50K_TO_100K: "50,000 - 100,000 km",
  FROM_100K_TO_150K: "100,000 - 150,000 km",
  FROM_150K_TO_200K: "150,000 - 200,000 km",
  OVER_200K: "Over 200,000 km",
};

export const sharingGoalLabels: Record<SharingGoal, { title: string; description: string }> = {
  EARN_EXTRA_INCOME: { title: "Earn extra income", description: "Make money from a car you already own." },
  COVER_CAR_PAYMENTS: { title: "Cover my car payments", description: "Let trips pay for the loan or lease." },
  BUILD_A_BUSINESS: { title: "Build a business", description: "Grow a fleet and host as a business." },
  CAR_SITS_IDLE: { title: "My car sits idle", description: "Put a car you rarely drive to good use." },
  HELP_PEOPLE_GET_AROUND: { title: "Help people get around", description: "Share with travellers and neighbours." },
};

export const carUsageLabels: Record<CarUsage, string> = {
  NEVER: "Never, it is a spare car",
  A_FEW_TIMES_A_MONTH: "A few times a month",
  A_FEW_TIMES_A_WEEK: "A few times a week",
  DAILY: "Every day",
};

export const monthlySharingLabels: Record<MonthlySharingTarget, { title: string; description: string }> = {
  UP_TO_5_DAYS: { title: "Rarely", description: "Up to 5 days a month, when I don't need the car." },
  FROM_6_TO_15_DAYS: { title: "Sometimes", description: "6 to 15 days a month." },
  MORE_THAN_15_DAYS: { title: "Often", description: "More than 15 days a month: as many trips as possible." },
};

export const advanceNoticeLabels: Record<AdvanceNotice, string> = {
  ONE_HOUR: "1 hour",
  THREE_HOURS: "3 hours",
  SIX_HOURS: "6 hours",
  TWELVE_HOURS: "12 hours",
  ONE_DAY: "1 day",
  TWO_DAYS: "2 days",
};
