import { z } from "zod";

/** Security deposit v1: the range the backend allows (`Listing.MIN_SECURITY_DEPOSIT` to `MAX_SECURITY_DEPOSIT`). */
export const MIN_SECURITY_DEPOSIT = 50;
export const MAX_SECURITY_DEPOSIT = 3000;

/** Whether the car asks for a deposit, and how much: a whole amount in the car's currency. */
export const securityDepositSchema = z
  .object({
    required: z.boolean(),
    amount: z.string().trim(),
  })
  .superRefine((values, context) => {
    if (!values.required) return;
    const amount = Number(values.amount);
    if (!/^\d{1,4}$/.test(values.amount) || amount < MIN_SECURITY_DEPOSIT || amount > MAX_SECURITY_DEPOSIT) {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: `Enter a whole amount from ${MIN_SECURITY_DEPOSIT} to ${MAX_SECURITY_DEPOSIT}.`,
      });
    }
  });

export type SecurityDepositInput = z.input<typeof securityDepositSchema>;
