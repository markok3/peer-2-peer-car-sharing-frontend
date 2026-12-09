import { z } from "zod";
import { mileageFields, refineMileage } from "./mileageSchema";

// Validation of the listing steps of "List your car" (React Hook Form + zod). The backend checks the same rules
// again; these give the host a message under each field before anything is sent.

export const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;

const transmissions = ["MANUAL", "AUTOMATIC"] as const;
const odometers = ["UNDER_50K", "FROM_50K_TO_100K", "FROM_100K_TO_150K", "FROM_150K_TO_200K", "OVER_200K"] as const;
const goals = ["EARN_EXTRA_INCOME", "COVER_CAR_PAYMENTS", "BUILD_A_BUSINESS", "CAR_SITS_IDLE", "HELP_PEOPLE_GET_AROUND"] as const;
const usages = ["NEVER", "A_FEW_TIMES_A_MONTH", "A_FEW_TIMES_A_WEEK", "DAILY"] as const;
const targets = ["UP_TO_5_DAYS", "FROM_6_TO_15_DAYS", "MORE_THAN_15_DAYS"] as const;
const notices = ["ONE_HOUR", "THREE_HOURS", "SIX_HOURS", "TWELVE_HOURS", "ONE_DAY", "TWO_DAYS"] as const;
const bodyTypes = ["SEDAN", "HATCHBACK", "ESTATE", "SUV", "COUPE", "CONVERTIBLE", "MINIVAN", "VAN", "PICKUP"] as const;
const fuelTypes = ["PETROL", "DIESEL", "HYBRID", "PLUG_IN_HYBRID", "ELECTRIC", "LPG"] as const;
const features = [
  "AIR_CONDITIONING",
  "GPS",
  "BLUETOOTH",
  "APPLE_CARPLAY",
  "ANDROID_AUTO",
  "CRUISE_CONTROL",
  "PARKING_SENSORS",
  "REVERSING_CAMERA",
  "HEATED_SEATS",
  "CHILD_SEAT",
  "ISOFIX",
  "PET_FRIENDLY",
  "ROOF_RACK",
  "TOW_BAR",
  "WINTER_TIRES",
  "SKI_RACK",
] as const;

/** Step "Your car". */
export const carStepSchema = z.object({
  address: z.string().trim().min(1, "Enter the street address.").max(200),
  city: z.string().trim().min(1, "Enter the city.").max(100),
  pickupInstructions: z.string().trim().max(500, "At most 500 characters."),
  vin: z
    .string()
    .transform((value) => value.replace(/\s/g, "").toUpperCase())
    .refine((value) => value === "" || VIN_PATTERN.test(value), {
      message: "A VIN has 17 letters and digits, never I, O or Q. Leave it empty if you don't have it.",
    }),
  year: z.number({ error: "Choose the year." }),
  make: z.string().trim().min(1, "Choose or type the make."),
  model: z.string().trim().min(1, "Choose or type the model."),
  transmission: z.enum(transmissions, { error: "Choose the transmission." }),
  odometer: z
    .enum(odometers, { error: "Choose the odometer reading." })
    .refine((value) => value !== "OVER_200K", { message: "Cars over 200,000 km can't be listed." }),
  cleanTitle: z
    .boolean({ error: "Answer this question." })
    .refine((clean) => clean, { message: "Cars that were declared a total loss can't be listed." }),
});
export type CarStepInput = z.input<typeof carStepSchema>;
export type CarStepValues = z.output<typeof carStepSchema>;

/** Step "Your goals" (optional). */
export const goalsStepSchema = z.object({
  goals: z.array(z.enum(goals)).min(1, "Choose at least one goal."),
  carUsage: z.enum(usages, { error: "Choose how often you use the car." }),
});
export type GoalsStepInput = z.input<typeof goalsStepSchema>;

/** Step "Monthly trips" (optional). */
export const monthlyTripsStepSchema = z.object({
  target: z.enum(targets, { error: "Choose one option." }),
});
export type MonthlyTripsStepInput = z.input<typeof monthlyTripsStepSchema>;

/** Step "Car availability". */
export const availabilityStepSchema = z
  .object({
    advanceNotice: z.enum(notices),
    bookingMode: z.enum(["INSTANT", "REQUEST"]),
    minTripDays: z.number().int().min(1),
    maxTripDays: z.number().int().min(1),
    price: z
      .string()
      .trim()
      .min(1, "Enter the daily price.")
      .refine((value) => Number(value) > 0, { message: "The price must be more than 0." }),
    currency: z.string().length(3),
    ...mileageFields,
  })
  .refine((values) => values.maxTripDays >= values.minTripDays, {
    path: ["maxTripDays"],
    message: "Must be at least the shortest trip.",
  })
  .superRefine(refineMileage);
export type AvailabilityStepInput = z.input<typeof availabilityStepSchema>;

/** Step "Vehicle details". */
export const vehicleDetailsStepSchema = z.object({
  plate: z.string().trim().min(1, "Enter the license plate.").max(15, "At most 15 characters."),
  bodyType: z.enum(bodyTypes, { error: "Choose the body type." }),
  fuelType: z.enum(fuelTypes, { error: "Choose the fuel." }),
  seats: z.number().int().min(1).max(9),
  doors: z.number().int().min(2).max(5),
  features: z.array(z.enum(features)),
  description: z.string().trim().max(2000, "At most 2,000 characters."),
});
export type VehicleDetailsStepInput = z.input<typeof vehicleDetailsStepSchema>;

/** Step "Safety & quality standards"; the host agreement only while the host has not accepted it. */
export const safetyStepSchema = (needsAgreement: boolean) =>
  z.object({
    standardsAccepted: z.boolean().refine((accepted) => accepted, { message: "Tick this box to continue." }),
    agreementAccepted: z
      .boolean()
      .refine((accepted) => !needsAgreement || accepted, { message: "Accept the host agreement to continue." }),
  });
export type SafetyStepInput = z.input<ReturnType<typeof safetyStepSchema>>;
