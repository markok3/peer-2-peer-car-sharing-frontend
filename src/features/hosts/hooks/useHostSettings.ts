"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppSelector } from "@/store/hooks";
import {
  emailPreferencesSchema,
  smsPreferencesSchema,
  type EmailPreferencesValues,
  type SmsPreferencesValues,
} from "../schemas/hostStepSchemas";
import { selectHostInitials } from "../store/hostsSelectors";
import { useHostAccount } from "./useHostAccount";

/** The logged-in host's account for the Settings tabs: loaded once when the tab opens. */
export function useHostSettingsAccount() {
  const host = useHostAccount();
  const initials = useAppSelector(selectHostInitials);
  const { load } = host;

  useEffect(() => {
    load().catch(() => {
      // Shown from the store's error.
    });
  }, [load]);

  return {
    host,
    account: host.account,
    initials,
    loading: host.account === null && host.busy,
    loadError: host.account ? null : host.error,
    reload: () => load().catch(() => undefined),
  };
}

/** Settings → Notifications for hosts: the email switches, saved with one button. */
export function useHostEmailPreferences() {
  const settings = useHostSettingsAccount();
  const saved = settings.account?.emailPreferences;
  const form = useForm<EmailPreferencesValues>({
    resolver: zodResolver(emailPreferencesSchema),
    defaultValues: { tripUpdates: true, tipsAndOffers: false },
  });

  const { reset } = form;
  useEffect(() => {
    if (saved) reset(saved);
  }, [saved, reset]);

  return {
    ...settings,
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await settings.host.saveEmailPreferences(values);
        toast.success("Email preferences saved");
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    saving: settings.host.busy || form.formState.isSubmitting,
    dirty: form.formState.isDirty,
    saveError: settings.account ? (settings.host.error?.message ?? null) : null,
  };
}

/** Settings → Notifications for hosts: the text message switch, saved with its own button. */
export function useHostSmsPreferences() {
  const settings = useHostSettingsAccount();
  const saved = settings.account?.smsPreferences;
  const form = useForm<SmsPreferencesValues>({
    resolver: zodResolver(smsPreferencesSchema),
    defaultValues: { tripUpdates: true },
  });

  const { reset } = form;
  useEffect(() => {
    if (saved) reset(saved);
  }, [saved, reset]);

  return {
    ...settings,
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await settings.host.saveSmsPreferences(values);
        toast.success("Text message preferences saved");
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    saving: settings.host.busy || form.formState.isSubmitting,
    dirty: form.formState.isDirty,
    saveError: settings.account ? (settings.host.error?.message ?? null) : null,
  };
}

/**
 * Settings → Login and security: close the host account (their cars are delisted), then log out.
 *
 * @param logOut the auth feature's log-out server action, passed down from the page
 */
export function useCloseHostAccount(logOut: () => Promise<void>) {
  const host = useHostAccount();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return {
    open,
    setOpen: (next: boolean) => {
      if (closing) return;
      setOpen(next);
      setError(null);
    },
    closing,
    error,
    async confirm() {
      setClosing(true);
      setError(null);
      try {
        await host.close();
        await logOut();
      } catch (cause) {
        setError((cause as { message?: string }).message ?? "Your account could not be closed.");
        setClosing(false);
      }
    },
  };
}
