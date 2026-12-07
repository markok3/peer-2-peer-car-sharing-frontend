import { z } from "zod";

/** The host's optional message when declining a request (shown to the renter). */
export const declineRequestSchema = z.object({
  message: z.string().trim().max(500, "Keep the message under 500 characters."),
});

export type DeclineRequestInput = z.infer<typeof declineRequestSchema>;
