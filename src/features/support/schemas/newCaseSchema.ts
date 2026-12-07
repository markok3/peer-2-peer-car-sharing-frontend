import { z } from "zod";

/** A new support request: what it's about, a short subject and the first message (backend `OpenCaseRequest`). */
export const newCaseSchema = z.object({
  topic: z.enum(
    ["TRIP_PROBLEM", "BOOKING", "PAYMENTS", "PAYOUTS", "DAMAGE", "ACCOUNT", "LISTING", "SAFETY", "OTHER"],
    { error: "Pick what your request is about." },
  ),
  subject: z
    .string()
    .trim()
    .min(3, "Give your request a short title (at least 3 characters).")
    .max(120, "Keep the title under 120 characters."),
  message: z
    .string()
    .trim()
    .min(1, "Tell us what happened.")
    .max(5000, "Keep your message under 5,000 characters."),
});

export type NewCaseInput = z.infer<typeof newCaseSchema>;
