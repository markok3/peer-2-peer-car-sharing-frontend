"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectLicenseStatus, selectRenterAccount, selectRentersBusy, selectRentersError } from "../store/rentersSelectors";
import { beginLicenseCheck, fetchRenterAccount } from "../store/rentersThunks";

/** How often the account is read again while the provider decides, and for how long at most. */
const POLL_MS = 4000;
const POLL_FOR_MS = 5 * 60 * 1000;

/**
 * The renter's automatic driver's license check. Loads the account, sends the renter to the ID verification provider
 * and, once they are back, reads the account again every few seconds until the provider has decided.
 *
 * @param returnPath the page of this app the provider sends the renter back to
 */
export function useLicenseCheck(returnPath: string) {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectRenterAccount);
  const status = useAppSelector(selectLicenseStatus);
  const busy = useAppSelector(selectRentersBusy);
  const error = useAppSelector(selectRentersError);
  const [pollingSince] = useState(() => Date.now());

  useEffect(() => {
    dispatch(fetchRenterAccount());
  }, [dispatch]);

  const checking = status === "checking";
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => {
      if (Date.now() - pollingSince > POLL_FOR_MS) {
        clearInterval(timer);
        return;
      }
      dispatch(fetchRenterAccount());
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [checking, dispatch, pollingSince]);

  const start = useCallback(async () => {
    try {
      const { url } = await dispatch(beginLicenseCheck(returnPath)).unwrap();
      window.location.assign(url);
    } catch {
      // The error is in the store and shown by the card.
    }
  }, [dispatch, returnPath]);

  return {
    account,
    status,
    busy,
    errorMessage: error ? error.message || "We couldn't start the check. Please try again." : null,
    start,
    retryHint: account?.licenseCheck?.retryHint ?? null,
    expiresOn: account?.driverLicense?.verified ? account.driverLicense.expiresOn : null,
  };
}
