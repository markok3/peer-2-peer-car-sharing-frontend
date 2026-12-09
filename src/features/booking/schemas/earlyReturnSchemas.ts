import { z } from "zod";

const message = z.string().trim().max(500, "Keep the message under 500 characters.");

/** The renter asks to return early: a day inside the allowed window and an optional note to the host. */
export const requestEarlyReturnSchema = (first: string, last: string) =>
  z.object({
    returnDate: z
      .string({ error: "Pick the day you'll return the car." })
      .min(1, "Pick the day you'll return the car.")
      .refine((day) => day >= first && day <= last, "Pick a day before your booked return day."),
    message,
  });

export type RequestEarlyReturnInput = z.infer<ReturnType<typeof requestEarlyReturnSchema>>;

/** The host accepts: optionally gives back up to `max` (shown as `maxLabel`) for the unused days, with an optional note. */
export const acceptEarlyReturnSchema = (max: number, maxLabel: string) =>
  z
    .object({
      giveRefund: z.boolean(),
      refundAmount: z.number({ error: "Enter an amount." }).optional(),
      message,
    })
    .superRefine((value, context) => {
      if (!value.giveRefund) return;
      if (value.refundAmount === undefined || value.refundAmount <= 0) {
        context.addIssue({ code: "custom", path: ["refundAmount"], message: "Enter an amount above zero." });
      } else if (value.refundAmount > max) {
        context.addIssue({
          code: "custom",
          path: ["refundAmount"],
          message: `You can give back at most ${maxLabel}, the price of the days returned.`,
        });
      } else if (Math.abs(value.refundAmount * 100 - Math.round(value.refundAmount * 100)) > 1e-6) {
        // With a tolerance: in floating point 4.35 * 100 is 434.99999999999994, not 435.
        context.addIssue({ code: "custom", path: ["refundAmount"], message: "Use at most two decimals." });
      }
    });

export type AcceptEarlyReturnInput = z.infer<ReturnType<typeof acceptEarlyReturnSchema>>;

/** The host keeps the booked return day, with an optional note. */
export const declineEarlyReturnSchema = z.object({ message });

export type DeclineEarlyReturnInput = z.infer<typeof declineEarlyReturnSchema>;
