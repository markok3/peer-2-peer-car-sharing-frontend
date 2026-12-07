import { z } from "zod";

/**
 * Settings forms that change the login itself (name, email, password), the same for renters and hosts. The rules
 * mirror the backend (`ChangeNameRequest`, `RequestEmailChangeRequest`, `ChangePasswordRequest`) and the Keycloak
 * realms' password policy: 10 to 128 characters and not the email. The backend checks everything again.
 */
export const nameSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(100, "Use at most 100 characters"),
  lastName: z.string().trim().min(1, "Enter your last name").max(100, "Use at most 100 characters"),
});
export type NameValues = z.infer<typeof nameSchema>;

/** @param currentEmail the account's email now: asking for it again makes no sense */
export function emailChangeSchema(currentEmail: string) {
  return z.object({
    newEmail: z
      .string()
      .trim()
      .min(1, "Enter your new email")
      .max(254, "Use at most 254 characters")
      .pipe(z.email("Enter a valid email"))
      .refine((email) => email.toLowerCase() !== currentEmail.toLowerCase(), "This is already your email"),
    currentPassword: z.string().min(1, "Enter your current password"),
  });
}
export type EmailChangeValues = z.infer<ReturnType<typeof emailChangeSchema>>;

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

/** @param email the account's email, which the password may not be */
export function passwordChangeSchema(email: string) {
  return z
    .object({
      currentPassword: z.string().min(1, "Enter your current password"),
      newPassword: z
        .string()
        .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
        .max(PASSWORD_MAX_LENGTH, `Use at most ${PASSWORD_MAX_LENGTH} characters`)
        .refine((password) => password.toLowerCase() !== email.toLowerCase(), "Don't use your email as your password"),
      confirmPassword: z.string().min(1, "Type the new password again"),
    })
    .refine((values) => values.confirmPassword === values.newPassword, {
      path: ["confirmPassword"],
      message: "The passwords don't match",
    })
    .refine((values) => values.newPassword !== values.currentPassword, {
      path: ["newPassword"],
      message: "Choose a password that is different from your current one",
    });
}
export type PasswordChangeValues = z.infer<ReturnType<typeof passwordChangeSchema>>;
