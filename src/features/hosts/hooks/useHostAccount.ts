"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ChangePayoutAccountRequest, SubmitDriverLicenseRequest } from "../models/HostRequests";
import { selectHostAccount, selectHostsBusy, selectHostsError, selectHostStepsDone } from "../store/hostsSelectors";
import { clearHostError } from "../store/hostsSlice";
import {
  acceptHostAgreement,
  activateHost,
  fetchHostAccount,
  saveDriverLicense,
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
      (phoneNumber: string, code: string | null) => dispatch(verifyPhone({ phoneNumber, code })).unwrap(),
      [dispatch],
    ),
    saveDriverLicense: useCallback(
      (request: SubmitDriverLicenseRequest) => dispatch(saveDriverLicense(request)).unwrap(),
      [dispatch],
    ),
    savePayoutAccount: useCallback(
      (request: ChangePayoutAccountRequest) => dispatch(savePayoutAccount(request)).unwrap(),
      [dispatch],
    ),
    acceptAgreement: useCallback((version: string) => dispatch(acceptHostAgreement(version)).unwrap(), [dispatch]),
    activate: useCallback(() => dispatch(activateHost()).unwrap(), [dispatch]),
    clearError: useCallback(() => dispatch(clearHostError()), [dispatch]),
  };
}
