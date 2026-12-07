import { z } from "zod";
import { FREE_FROM_DAYS } from "../models/Delivery";

const AMOUNT = /^\d{1,6}([.,]\d{1,2})?$/;
const MAX_INSTRUCTIONS = 500;

/** A fee typed by the host: digits with up to 2 decimals, 0 allowed (free). */
export const toAmount = (value: string) => Number(value.trim().replace(",", "."));

const airportSchema = z.object({
  airport: z.string(),
  enabled: z.boolean(),
  fee: z.string().trim(),
  handover: z.enum(["MEET_AT_ARRIVALS", "AIRPORT_CAR_PARK"]),
  instructions: z.string().trim().max(MAX_INSTRUCTIONS, `At most ${MAX_INSTRUCTIONS} characters.`),
});

/** The host's delivery settings: address delivery within a radius, and airport handovers. */
export const deliverySettingsSchema = z
  .object({
    addressEnabled: z.boolean(),
    radiusKm: z.number().int().min(1).max(50),
    baseFee: z.string().trim(),
    feePerKm: z.string().trim(),
    freeFromDays: z.enum(["NEVER", ...FREE_FROM_DAYS.map(String)] as [string, ...string[]]),
    airports: z.array(airportSchema),
  })
  .superRefine((values, context) => {
    if (values.addressEnabled) {
      if (!AMOUNT.test(values.baseFee)) {
        context.addIssue({ code: "custom", path: ["baseFee"], message: "Enter the delivery fee, 0 for free." });
      }
      if (values.feePerKm !== "" && !AMOUNT.test(values.feePerKm)) {
        context.addIssue({ code: "custom", path: ["feePerKm"], message: "Enter an amount, or leave it empty." });
      }
    }
    values.airports.forEach((airport, index) => {
      if (airport.enabled && !AMOUNT.test(airport.fee)) {
        context.addIssue({
          code: "custom",
          path: ["airports", index, "fee"],
          message: "Enter the airport fee, 0 for free.",
        });
      }
    });
  });

export type DeliverySettingsInput = z.input<typeof deliverySettingsSchema>;
