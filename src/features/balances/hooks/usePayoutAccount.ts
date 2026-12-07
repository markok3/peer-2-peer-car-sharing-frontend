"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectPayoutAccount,
  selectPayoutAccountBusy,
  selectPayoutAccountError,
  selectPayoutAccountState,
} from "../store/balancesSelectors";
import { loadPayoutAccount, openPayoutAccount, refreshPayoutAccount } from "../store/balancesThunks";

/**
 * The host's payout account and its onboarding: `start` opens the account (once) and shows the provider's form;
 * when the host closes it, the account is read back from the provider and `onReady` runs once it can receive money.
 */
export function usePayoutAccount(onReady?: () => void) {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectPayoutAccount);
  const state = useAppSelector(selectPayoutAccountState);
  const busy = useAppSelector(selectPayoutAccountBusy);
  const error = useAppSelector(selectPayoutAccountError);
  const [onboarding, setOnboarding] = useState(false);

  useEffect(() => {
    dispatch(loadPayoutAccount());
  }, [dispatch]);

  const start = useCallback(async () => {
    if (account?.status === "NOT_STARTED") {
      await dispatch(openPayoutAccount()).unwrap();
    }
    setOnboarding(true);
  }, [account?.status, dispatch]);

  const finish = useCallback(async () => {
    setOnboarding(false);
    const updated = await dispatch(refreshPayoutAccount()).unwrap();
    if (updated.status === "READY") onReady?.();
  }, [dispatch, onReady]);

  return {
    account,
    state,
    busy,
    error: error?.message ?? null,
    onboarding,
    ready: account?.status === "READY",
    start: () => start().catch(() => undefined),
    finish: () => finish().catch(() => undefined),
    reload: () => dispatch(loadPayoutAccount()),
  };
}
