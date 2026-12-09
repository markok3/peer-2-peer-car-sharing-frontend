import { z } from "zod";

export const MIN_DAILY_PRICE = 10;
export const MAX_DAILY_PRICE = 1000;
export const MAX_BOOKED_DAYS = 30;

/** The earnings calculator: a daily price in whole euros (typed) and the days booked in a month (slider). */
export const earningsCalculatorSchema = z.object({
  dailyPrice: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, "Enter a whole number of euros.")
    .refine(
      (value) => Number(value) >= MIN_DAILY_PRICE && Number(value) <= MAX_DAILY_PRICE,
      `Enter a price from €${MIN_DAILY_PRICE} to €${MAX_DAILY_PRICE} a day.`,
    ),
  bookedDays: z.number().int().min(1).max(MAX_BOOKED_DAYS),
});

export type EarningsCalculatorInput = z.input<typeof earningsCalculatorSchema>;
