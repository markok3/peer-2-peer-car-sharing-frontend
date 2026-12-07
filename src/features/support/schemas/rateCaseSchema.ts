import { z } from "zod";

/** How support did on a solved case: 1 to 5 stars and an optional comment. */
export const rateCaseSchema = z.object({
  rating: z.number({ error: "Pick a rating." }).int().min(1, "Pick a rating.").max(5),
  comment: z.string().trim().max(1000, "Keep your comment under 1,000 characters."),
});

export type RateCaseInput = z.infer<typeof rateCaseSchema>;
