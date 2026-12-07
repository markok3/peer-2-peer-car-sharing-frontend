import { z } from "zod";

/** The host cancels a confirmed trip: a reason (shown to the renter) and an optional message. */
export const cancelTripSchema = z.object({
  reason: z.enum(["CAR_UNAVAILABLE", "CAR_NEEDS_REPAIR", "PERSONAL_REASONS", "OTHER"], {
    error: "Choose why you cancel.",
  }),
  message: z.string().trim().max(500, "Keep the message under 500 characters."),
});

export type CancelTripInput = z.infer<typeof cancelTripSchema>;
