import { z } from "zod";

/** Settings → Notifications (React Hook Form + zod). */
export const emailPreferencesSchema = z.object({
  tripUpdates: z.boolean(),
  tipsAndOffers: z.boolean(),
});
export type EmailPreferencesValues = z.infer<typeof emailPreferencesSchema>;
