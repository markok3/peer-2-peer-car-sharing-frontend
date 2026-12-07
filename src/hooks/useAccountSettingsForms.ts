"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { EmailConfirmationState } from "@/components/settings/EmailConfirmationView";
import type { EmailSettingsProps } from "@/components/settings/EmailSettingsCard";
import type { NameSettingsProps } from "@/components/settings/NameSettingsCard";
import type { PasswordSettingsProps } from "@/components/settings/PasswordSettingsCard";
import {
  emailChangeSchema,
  nameSchema,
  passwordChangeSchema,
  type EmailChangeValues,
  type NameValues,
  type PasswordChangeValues,
} from "@/lib/forms/accountSchemas";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { passwordStrength } from "@/lib/forms/passwordStrength";
import { formatMoment } from "@/lib/format";
import type { ApiError } from "@/models/ApiError";

/**
 * The forms that change the login itself (Settings → Profile and Login and security), the same for renters and hosts.
 * Each feature's hooks pass in its account and its own thunks (renters, hosts); these hooks hold the React Hook Form
 * state and turn API errors into field errors (`applyServerErrors`) or one message for the card.
 */

/** The part of a renter or host account these forms need. */
export type LoginDetails = {
  firstName: string;
  lastName: string;
  email: string;
  pendingEmail: string | null;
  pendingEmailExpiresAt: string | null;
};

/** Puts the API's field errors under the fields; returns the message to show when none of them belongs to a field. */
function cardError<T extends FieldValues>(form: UseFormReturn<T>, error: unknown): string | null {
  applyServerErrors(form, error);
  const apiError = error as Partial<ApiError> | undefined;
  const fields = Object.keys(form.getValues());
  const onField = Object.keys(apiError?.fieldErrors ?? {}).some((name) => fields.includes(name));
  return onField ? null : (apiError?.message ?? "Something went wrong. Please try again.");
}

/** Settings → Profile: the legal name. Saving also renews the name in the session, so the header shows it. */
export function useNameForm(
  account: LoginDetails | null,
  save: (name: NameValues) => Promise<unknown>,
): NameSettingsProps {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<NameValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { firstName: "", lastName: "" },
  });

  const { reset } = form;
  const firstName = account?.firstName;
  const lastName = account?.lastName;
  useEffect(() => {
    if (firstName !== undefined && lastName !== undefined) reset({ firstName, lastName });
  }, [firstName, lastName, reset]);

  return {
    form,
    error,
    saving: form.formState.isSubmitting,
    onSubmit: form.handleSubmit(async (values) => {
      setError(null);
      try {
        await save(values);
        toast.success("Name saved");
        router.refresh();
      } catch (cause) {
        setError(cardError(form, cause));
      }
    }),
  };
}

/**
 * Settings → Profile: the email. A change needs the current password and waits for the link sent to the new address;
 * "Send a new link" opens the form again for the pending address (the password is asked again).
 */
export function useEmailChangeForm(
  account: LoginDetails | null,
  actions: { request: (values: EmailChangeValues) => Promise<unknown>; cancel: () => Promise<unknown> },
): EmailSettingsProps {
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentEmail = account?.email ?? "";
  // The schema refuses the current email, which changes after a confirmation: read it when validating.
  const emailRef = useRef(currentEmail);
  useEffect(() => {
    emailRef.current = currentEmail;
  }, [currentEmail]);
  const form = useForm<EmailChangeValues>({
    resolver: (values, context, options) => zodResolver(emailChangeSchema(emailRef.current))(values, context, options),
    defaultValues: { newEmail: "", currentPassword: "" },
  });

  const open = (newEmail: string) => {
    setError(null);
    form.reset({ newEmail, currentPassword: "" });
    setEditing(true);
    requestAnimationFrame(() => form.setFocus(newEmail ? "currentPassword" : "newEmail"));
  };

  const pending =
    account?.pendingEmail && account.pendingEmailExpiresAt
      ? { email: account.pendingEmail, expiresAt: `on ${formatMoment(account.pendingEmailExpiresAt)}` }
      : null;

  return {
    currentEmail,
    pending,
    editing,
    startEditing: () => open(""),
    stopEditing: () => {
      setEditing(false);
      setError(null);
      form.reset({ newEmail: "", currentPassword: "" });
    },
    resend: () => open(pending?.email ?? ""),
    cancelling,
    cancelChange: async () => {
      setCancelling(true);
      setError(null);
      try {
        await actions.cancel();
        toast.success("Email change cancelled");
      } catch (cause) {
        setError((cause as Partial<ApiError>)?.message ?? "The change could not be cancelled.");
      } finally {
        setCancelling(false);
      }
    },
    form,
    error,
    saving: form.formState.isSubmitting,
    onSubmit: form.handleSubmit(async (values) => {
      setError(null);
      try {
        await actions.request(values);
        toast.success(`We sent a link to ${values.newEmail}`, {
          description: "Open it to switch your account to that email.",
        });
        setEditing(false);
        form.reset({ newEmail: "", currentPassword: "" });
      } catch (cause) {
        setError(cardError(form, cause));
      }
    }),
  };
}

/** Settings → Login and security: the password. Saving signs out the person's other devices (the backend does it). */
export function usePasswordChangeForm(
  email: string | null,
  change: (values: PasswordChangeValues) => Promise<unknown>,
): PasswordSettingsProps {
  const [error, setError] = useState<string | null>(null);
  const emailRef = useRef(email ?? "");
  useEffect(() => {
    emailRef.current = email ?? "";
  }, [email]);
  const form = useForm<PasswordChangeValues>({
    resolver: (values, context, options) => zodResolver(passwordChangeSchema(emailRef.current))(values, context, options),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  return {
    form,
    error,
    strength: passwordStrength(newPassword ?? ""),
    saving: form.formState.isSubmitting,
    onSubmit: form.handleSubmit(async (values) => {
      setError(null);
      try {
        await change(values);
        form.reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
        toast.success("Password changed", { description: "We signed you out on your other devices." });
      } catch (cause) {
        setError(cardError(form, cause));
      }
    }),
  };
}

/**
 * The page a confirmation link opens: confirms once (also under React's strict mode, which runs effects twice) and
 * refreshes the page's server parts, so the header shows the new email.
 */
export function useEmailConfirmation(
  token: string,
  confirm: (token: string) => Promise<{ email: string }>,
): EmailConfirmationState {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<EmailConfirmationState>({ status: "confirming" });

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirm(token)
      .then((account) => {
        setState({ status: "confirmed", email: account.email });
        router.refresh();
      })
      .catch((cause: Partial<ApiError>) =>
        setState({ status: "failed", message: cause?.message ?? "Something went wrong. Please try again." }),
      );
  }, [token, confirm, router]);

  if (!token) {
    return { status: "failed", message: "This link is incomplete. Open the link from the email again." };
  }
  return state;
}
