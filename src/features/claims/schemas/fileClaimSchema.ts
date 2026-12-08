import { z } from "zod";

export const MAX_CLAIM_ITEMS = 10;
export const MAX_ITEM_PHOTOS = 10;
export const MAX_CLAIM_TOTAL = 50000;

const claimItemSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Say what was damaged and what the repair needs, in at least 10 characters.")
    .max(1000, "Keep it under 1,000 characters."),
  estimate: z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, "Enter the repair estimate, like 180 or 180.50.")
    .refine((value) => Number(value) > 0, "The estimate must be more than 0."),
  damageIds: z.array(z.string()).max(8, "Link at most 8 reported damages."),
  photoIds: z.array(z.string()).max(MAX_ITEM_PHOTOS, `Add at most ${MAX_ITEM_PHOTOS} photos.`),
});

/**
 * A damage claim: one item per repair, each with its estimate, the damage the renter reported at return that shows it
 * and the host's own photos. Evidence is optional, but our team is unlikely to approve a disputed claim without it.
 */
export const fileClaimSchema = z
  .object({
    items: z
      .array(claimItemSchema)
      .min(1, "Add what you claim for.")
      .max(MAX_CLAIM_ITEMS, `Add at most ${MAX_CLAIM_ITEMS} items.`),
  })
  .superRefine((value, context) => {
    const total = value.items.reduce((sum, item) => sum + (Number(item.estimate) || 0), 0);
    if (total > MAX_CLAIM_TOTAL) {
      context.addIssue({
        code: "custom",
        path: ["items"],
        message: `A claim can be at most ${MAX_CLAIM_TOTAL.toLocaleString("en-GB")} in all.`,
      });
    }
  });

export type FileClaimInput = z.infer<typeof fileClaimSchema>;
