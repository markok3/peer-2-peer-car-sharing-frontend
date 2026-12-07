import { z } from "zod";

const newDamageSchema = z.object({
  imageIds: z.array(z.string()).min(1, "Add at least one photo of this damage.").max(8, "Add at most 8 photos."),
  description: z.string().trim().max(500, "Keep the note under 500 characters."),
});

/**
 * The damage step: none found, or the car's known damage that is still there and/or new damage, each with at least
 * one photo and an optional note.
 */
export const damageSchema = z
  .object({
    damageFound: z.enum(["yes", "no"], { error: "Tell us whether you found any damage." }),
    stillThereIds: z.array(z.string()),
    newDamages: z.array(newDamageSchema).max(8, "Add at most 8 new damages."),
  })
  .superRefine((value, context) => {
    if (value.damageFound === "yes" && value.stillThereIds.length === 0 && value.newDamages.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["newDamages"],
        message: "Tick the known damage that is still there, or add the damage you found.",
      });
    }
  });

export type DamageInput = z.infer<typeof damageSchema>;
