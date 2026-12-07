import { z } from "zod";

// Validation of the host steps of "List your car" (React Hook Form + zod). The backend checks the same rules again.

/** "+389 70 123 456" → "+38970123456". */
export const normalizePhone = (value: string) => value.replace(/[\s()-]/g, "");

/** Step "Mobile number"; `code` is checked only once a code was sent. */
export const mobileNumberSchema = z
  .object({
    phoneNumber: z
      .string()
      .trim()
      .min(1, "Enter your mobile number.")
      .refine((value) => /^\+[1-9]\d{6,14}$/.test(normalizePhone(value)), {
        message: "Use the international format with the country code, like +389 70 123 456.",
      }),
    code: z.string(),
    codeSent: z.boolean(),
  })
  .refine((values) => !values.codeSent || /^\d{6}$/.test(values.code), {
    path: ["code"],
    message: "Enter the 6-digit code.",
  });
export type MobileNumberInput = z.input<typeof mobileNumberSchema>;

/** Settings → Notifications. */
export const emailPreferencesSchema = z.object({
  tripUpdates: z.boolean(),
  tipsAndOffers: z.boolean(),
});
export type EmailPreferencesValues = z.infer<typeof emailPreferencesSchema>;

/** Settings → Notifications → Text messages. */
export const smsPreferencesSchema = z.object({
  tripUpdates: z.boolean(),
});
export type SmsPreferencesValues = z.infer<typeof smsPreferencesSchema>;
