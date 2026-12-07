import { z } from "zod";

/** The host marks a damage as repaired, with an optional note. */
export const repairDamageSchema = z.object({
  note: z.string().trim().max(500, "Keep the note under 500 characters."),
});

export type RepairDamageInput = z.infer<typeof repairDamageSchema>;
