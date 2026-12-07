import { z } from "zod";

/** Damage found, with at least one photo and an optional note, or none. */
export const damageSchema = z
  .object({
    damageFound: z.enum(["yes", "no"], { error: "Tell us whether you found any damage." }),
    imageIds: z.array(z.string()).max(8, "Add at most 8 photos of the damage."),
    description: z.string().trim().max(500, "Keep the note under 500 characters."),
  })
  .superRefine((value, context) => {
    if (value.damageFound === "yes" && value.imageIds.length === 0) {
      context.addIssue({ code: "custom", path: ["imageIds"], message: "Add at least one photo of the damage." });
    }
  });

export type DamageInput = z.infer<typeof damageSchema>;
