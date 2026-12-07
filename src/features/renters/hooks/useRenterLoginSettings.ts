"use client";

import { useCallback } from "react";
import { useEmailChangeForm, useEmailConfirmation, useNameForm, usePasswordChangeForm } from "@/hooks/useAccountSettingsForms";
import type { EmailChangeValues, NameValues, PasswordChangeValues } from "@/lib/forms/accountSchemas";
import { useAppDispatch } from "@/store/hooks";
import {
  cancelRenterEmailChange,
  changeRenterPassword,
  confirmRenterEmailChange,
  requestRenterEmailChange,
  saveRenterName,
} from "../store/rentersThunks";
import { useRenterAccount } from "./useRenterAccount";

/** Settings → Profile for renters: the account, the name form and the email change. */
export function useRenterProfileSettings() {
  const dispatch = useAppDispatch();
  const renter = useRenterAccount();
  const name = useNameForm(renter.account, (values: NameValues) => dispatch(saveRenterName(values)).unwrap());
  const email = useEmailChangeForm(renter.account, {
    request: (values: EmailChangeValues) => dispatch(requestRenterEmailChange(values)).unwrap(),
    cancel: () => dispatch(cancelRenterEmailChange()).unwrap(),
  });
  return { ...renter, name, email };
}

/** Settings → Login and security for renters: the password form. */
export function useRenterPasswordSettings() {
  const dispatch = useAppDispatch();
  const renter = useRenterAccount();
  const password = usePasswordChangeForm(renter.account?.email ?? null, (values: PasswordChangeValues) =>
    dispatch(
      changeRenterPassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    ).unwrap(),
  );
  return { ...renter, password };
}

/** The page the renter's confirmation link opens (`/account/email-confirmation?token=...`). */
export function useRenterEmailConfirmation(token: string) {
  const dispatch = useAppDispatch();
  const confirm = useCallback((value: string) => dispatch(confirmRenterEmailChange(value)).unwrap(), [dispatch]);
  return useEmailConfirmation(token, confirm);
}
