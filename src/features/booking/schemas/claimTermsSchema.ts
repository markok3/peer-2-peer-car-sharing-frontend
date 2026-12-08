import { z } from "zod";

/**
 * Claims v3: at checkout the renter agrees that the card they book with may be charged for a damage claim they accept
 * or our team approves, if they don't pay it within 7 days (like the big platforms' checkout terms). Required.
 */
export const claimTermsSchema = z.object({
  agreed: z.boolean().refine((agreed) => agreed, "Agree to the damage claim terms to book."),
});

export type ClaimTermsInput = z.infer<typeof claimTermsSchema>;
