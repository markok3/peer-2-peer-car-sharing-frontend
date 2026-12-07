"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { payoutSchema, type PayoutInput, type PayoutValues } from "../schemas/hostStepSchemas";
import { useHostAccount } from "./useHostAccount";

/** Step "Payout" (placeholder): the IBAN and account holder are only saved; no payment provider is connected yet. */
export function usePayoutStep(onSaved: () => void) {
  const host = useHostAccount();
  const form = useForm<PayoutInput, unknown, PayoutValues>({
    resolver: zodResolver(payoutSchema),
    defaultValues: {
      iban: host.account?.payoutAccount?.iban ?? "",
      accountHolder:
        host.account?.payoutAccount?.accountHolder ??
        [host.account?.firstName, host.account?.lastName].filter(Boolean).join(" "),
    },
  });
  return {
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await host.savePayoutAccount(values);
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    busy: host.busy || form.formState.isSubmitting,
    error: host.error?.message ?? null,
  };
}
