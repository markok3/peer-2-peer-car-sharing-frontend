import { z } from "zod";

/** "Add a card": our own field. The card number, expiry and CVC are the provider's fields, checked by the provider. */
export const addCardSchema = z.object({
  holderName: z.string().trim().min(2, "Enter the name on the card.").max(100, "Use at most 100 characters."),
});
export type AddCardValues = z.infer<typeof addCardSchema>;
