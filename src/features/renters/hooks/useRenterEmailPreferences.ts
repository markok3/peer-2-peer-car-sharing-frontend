"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { emailPreferencesSchema, type EmailPreferencesValues } from "../schemas/settingsSchemas";
import { selectRentersSaveError, selectRentersSaving } from "../store/rentersSelectors";
import { saveRenterEmailPreferences } from "../store/rentersThunks";
import { useRenterAccount } from "./useRenterAccount";

/** Settings → Notifications for renters: the email switches, saved with one button. */
export function useRenterEmailPreferences() {
  const dispatch = useAppDispatch();
  const renter = useRenterAccount();
  const saving = useAppSelector(selectRentersSaving);
  const saveError = useAppSelector(selectRentersSaveError);
  const saved = renter.account?.emailPreferences;
  const form = useForm<EmailPreferencesValues>({
    resolver: zodResolver(emailPreferencesSchema),
    defaultValues: { tripUpdates: true, tipsAndOffers: false },
  });

  // Show what is saved once the account has loaded (and again after saving).
  const { reset } = form;
  useEffect(() => {
    if (saved) reset(saved);
  }, [saved, reset]);

  return {
    ...renter,
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await dispatch(saveRenterEmailPreferences(values)).unwrap();
        toast.success("Email preferences saved");
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    saving: saving || form.formState.isSubmitting,
    dirty: form.formState.isDirty,
    saveError: saveError?.message ?? null,
  };
}
