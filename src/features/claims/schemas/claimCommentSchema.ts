import { z } from "zod";

/** A comment on a claim, for the other side and our team. */
export const claimCommentSchema = z.object({
  text: z.string().trim().min(1, "Write a comment first.").max(2000, "Keep it under 2,000 characters."),
});

export type ClaimCommentInput = z.infer<typeof claimCommentSchema>;
