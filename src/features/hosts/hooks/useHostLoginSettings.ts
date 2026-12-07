"use client";

import { useCallback } from "react";
import { useEmailChangeForm, useEmailConfirmation, useNameForm, usePasswordChangeForm } from "@/hooks/useAccountSettingsForms";
import type { EmailChangeValues, NameValues, PasswordChangeValues } from "@/lib/forms/accountSchemas";
import { useAppDispatch } from "@/store/hooks";
import {
  cancelHostEmailChange,
  changeHostPassword,
  confirmHostEmailChange,
  requestHostEmailChange,
  saveHostName,
} from "../store/hostsThunks";
import { useHostSettingsAccount } from "./useHostSettings";

/** Settings → Profile for hosts: the name form and the email change (the photo and phone have their own hooks). */
export function useHostLoginDetails() {
  const dispatch = useAppDispatch();
  const settings = useHostSettingsAccount();
  const name = useNameForm(settings.account, (values: NameValues) => dispatch(saveHostName(values)).unwrap());
  const email = useEmailChangeForm(settings.account, {
    request: (values: EmailChangeValues) => dispatch(requestHostEmailChange(values)).unwrap(),
    cancel: () => dispatch(cancelHostEmailChange()).unwrap(),
  });
  return { name, email };
}

/** Settings → Login and security for hosts: the password form. */
export function useHostPasswordSettings() {
  const dispatch = useAppDispatch();
  const settings = useHostSettingsAccount();
  const password = usePasswordChangeForm(settings.account?.email ?? null, (values: PasswordChangeValues) =>
    dispatch(changeHostPassword({ currentPassword: values.currentPassword, newPassword: values.newPassword })).unwrap(),
  );
  return { ...settings, password };
}

/** The page the host's confirmation link opens (`/host/settings/email-confirmation?token=...`). */
export function useHostEmailConfirmation(token: string) {
  const dispatch = useAppDispatch();
  const confirm = useCallback((value: string) => dispatch(confirmHostEmailChange(value)).unwrap(), [dispatch]);
  return useEmailConfirmation(token, confirm);
}
