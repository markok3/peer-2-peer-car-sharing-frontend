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


/** ISO 13616 check digits (mod 97), so typos are caught before saving. */
function validIban(value: string) {
  const iban = value.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

/** Step "Payout" (placeholder: only saved). */
export const payoutSchema = z.object({
  accountHolder: z.string().trim().min(1, "Enter the account holder's name.").max(100),
  iban: z
    .string()
    .trim()
    .min(1, "Enter the IBAN.")
    .refine(validIban, { message: "This IBAN is not valid. Check it against your bank card or statement." })
    .transform((value) => value.replace(/\s/g, "").toUpperCase()),
});
export type PayoutInput = z.input<typeof payoutSchema>;
export type PayoutValues = z.output<typeof payoutSchema>;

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
