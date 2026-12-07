import { z } from "zod";
import { commentRule, starsSchema } from "./carReviewSchema";

/** The host's review of the renter; same comment rule as the renter's review. */
export const renterReviewSchema = z
  .object({
    rating: starsSchema,
    communication: starsSchema,
    cleanliness: starsSchema,
    rulesFollowed: starsSchema,
    comment: z.string().max(1000, "Keep your review under 1,000 characters."),
  })
  .superRefine(commentRule);

export type RenterReviewInput = z.infer<typeof renterReviewSchema>;
