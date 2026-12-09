import { z } from "zod";

/** Extra mileage v1: why the renter disputes the extra kilometres (the backend's `DisputeMileageRequest`, 10–1000). */
export const mileageDisputeSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Tell us in a sentence or two what's wrong with the readings.")
    .max(1000, "At most 1,000 characters."),
});

export type MileageDisputeInput = z.infer<typeof mileageDisputeSchema>;
