"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { ChangePayoutAccountRequest } from "../models/HostRequests";
import type { SmsPreferences } from "../models/SmsPreferences";
import { selectHostAccount, selectHostsBusy, selectHostsError, selectHostStepsDone } from "../store/hostsSelectors";
import { clearHostError } from "../store/hostsSlice";
import {
  acceptHostAgreement,
  activateHost,
  closeHostAccount,
  fetchHostAccount,
  saveHostEmailPreferences,
  saveHostSmsPreferences,
  savePayoutAccount,
  saveProfilePhoto,
  sendPhoneCode,
  verifyPhone,
} from "../store/hostsThunks";

/**
 * The logged-in host's account and its onboarding actions (the host steps of listing a car).
 * Every action resolves when saved and rejects with the API error.
 */
export function useHostAccount() {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectHostAccount);
  const stepsDone = useAppSelector(selectHostStepsDone);
  const busy = useAppSelector(selectHostsBusy);
  const error = useAppSelector(selectHostsError);

  return {
    account,
    stepsDone,
    busy,
    error,
    load: useCallback(() => dispatch(fetchHostAccount()).unwrap(), [dispatch]),
    saveProfilePhoto: useCallback((imageId: string) => dispatch(saveProfilePhoto(imageId)).unwrap(), [dispatch]),
    sendPhoneCode: useCallback((phoneNumber: string) => dispatch(sendPhoneCode(phoneNumber)).unwrap(), [dispatch]),
    verifyPhone: useCallback(
      (phoneNumber: string, code: string) => dispatch(verifyPhone({ phoneNumber, code })).unwrap(),
      [dispatch],
    ),
    savePayoutAccount: useCallback(
      (request: ChangePayoutAccountRequest) => dispatch(savePayoutAccount(request)).unwrap(),
      [dispatch],
    ),
    acceptAgreement: useCallback((version: string) => dispatch(acceptHostAgreement(version)).unwrap(), [dispatch]),
    activate: useCallback(() => dispatch(activateHost()).unwrap(), [dispatch]),
    saveEmailPreferences: useCallback(
      (preferences: EmailPreferences) => dispatch(saveHostEmailPreferences(preferences)).unwrap(),
      [dispatch],
    ),
    saveSmsPreferences: useCallback(
      (preferences: SmsPreferences) => dispatch(saveHostSmsPreferences(preferences)).unwrap(),
      [dispatch],
    ),
    close: useCallback(() => dispatch(closeHostAccount()).unwrap(), [dispatch]),
    clearError: useCallback(() => dispatch(clearHostError()), [dispatch]),
  };
}
