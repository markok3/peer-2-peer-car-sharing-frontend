import { z } from "zod";

const stars = z
  .number({ error: "Choose from 1 to 5 stars." })
  .int()
  .min(1, "Choose from 1 to 5 stars.")
  .max(5, "Choose from 1 to 5 stars.");

/**
 * The backend's rules (`ReviewRules`): a comment is optional for 4 and 5 stars and required, at least 25 characters,
 * for 1 to 3 stars; at most 1,000 characters.
 */
export function commentRule<T extends { rating: number; comment: string }>(value: T, ctx: z.RefinementCtx) {
  if (value.rating <= 3 && value.comment.trim().length < 25) {
    ctx.addIssue({
      code: "custom",
      path: ["comment"],
      message: "For 1 to 3 stars, tell us what went wrong in at least 25 characters.",
    });
  }
}

/** The renter's review of the car and host. Stars start at 0 (not chosen). */
export const carReviewSchema = z
  .object({
    rating: stars,
    cleanliness: stars,
    maintenance: stars,
    communication: stars,
    convenience: stars,
    accuracy: stars,
    comment: z.string().max(1000, "Keep your review under 1,000 characters."),
  })
  .superRefine(commentRule);

export type CarReviewInput = z.infer<typeof carReviewSchema>;

export { stars as starsSchema };
