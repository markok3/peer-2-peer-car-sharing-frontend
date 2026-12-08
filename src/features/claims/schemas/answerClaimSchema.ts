import { z } from "zod";

/** The renter's answer: accept the claim, or dispute it and say why. */
export const answerClaimSchema = z
  .object({
    answer: z.enum(["ACCEPT", "DISPUTE"], { error: "Accept the claim or dispute it." }),
    comment: z.string().trim().max(2000, "Keep it under 2,000 characters."),
  })
  .superRefine((value, context) => {
    if (value.answer === "DISPUTE" && value.comment.length < 10) {
      context.addIssue({
        code: "custom",
        path: ["comment"],
        message: "Tell us why you disagree, in at least 10 characters.",
      });
    }
  });

export type AnswerClaimInput = z.infer<typeof answerClaimSchema>;
