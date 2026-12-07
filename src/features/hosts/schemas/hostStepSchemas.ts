import { z } from "zod";

// Validation of the host steps of "List your car" (React Hook Form + zod). The backend checks the same rules again.

export const MIN_HOST_AGE = 21;

const today = () => new Date().toISOString().slice(0, 10);

/** yyyy-MM-dd of the day someone born on `date` turns `years`. */
function addYears(date: string, years: number) {
  const [y, m, d] = date.split("-").map(Number);
  return `${String(y + years).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** "+389 70 123 456" → "+38970123456". */
export const normalizePhone = (value: string) => value.replace(/[\s()-]/g, "");

/** Step "Mobile number"; `code` is checked only once a code was sent (verification by SMS turned on). */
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

/** Step "Driver's license". */
export const driverLicenseSchema = z.object({
  firstName: z.string().trim().min(1, "Enter the first name as on the license.").max(100),
  lastName: z.string().trim().min(1, "Enter the last name as on the license.").max(100),
  country: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "Use the two-letter country code, like MK or DE.")
    .transform((value) => value.toUpperCase()),
  number: z.string().trim().min(1, "Enter the license number.").max(30, "At most 30 characters."),
  dateOfBirth: z
    .string()
    .min(1, "Enter your date of birth.")
    .refine((date) => addYears(date, MIN_HOST_AGE) <= today(), {
      message: `Hosts must be at least ${MIN_HOST_AGE} years old.`,
    }),
  expiresOn: z
    .string()
    .min(1, "Enter the expiration date.")
    .refine((date) => date > today(), { message: "This license has expired." }),
});
export type DriverLicenseInput = z.input<typeof driverLicenseSchema>;
export type DriverLicenseValues = z.output<typeof driverLicenseSchema>;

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
