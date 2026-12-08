import { z } from "zod";

/** An appeal of a suspension or termination: why the decision is wrong (backend `OpenCaseRequest`, topic APPEAL). */
export const appealSchema = z.object({
  subject: z.string(),
  message: z
    .string()
    .trim()
    .min(20, "Tell us why you think the decision is wrong (at least 20 characters).")
    .max(5000, "Keep your appeal under 5,000 characters."),
});

export type AppealInput = z.infer<typeof appealSchema>;
