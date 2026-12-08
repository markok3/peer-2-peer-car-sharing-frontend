"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectPayoutAccount,
  selectPayoutAccountBusy,
  selectPayoutAccountError,
  selectPayoutAccountState,
} from "../store/balancesSelectors";
import { checkPayoutAccount, loadPayoutAccount, openPayoutAccount, refreshPayoutAccount } from "../store/balancesThunks";

/** After the provider's form closes, how often and how many times the account is read back until it is ready. */
const CHECK_EVERY_MS = 3000;
const CHECKS = 20;

/**
 * The host's payout account and its onboarding: `start` opens the account (once) and shows the provider's form;
 * when the host closes it, the account is read back from the provider and `onReady` runs once it can receive money.
 *
 * The provider checks what the host submitted on its own time (Stripe took about 20 seconds in testing), so right
 * after the form closes the account is often not ready yet. The hook then keeps reading it back for a minute
 * (`checking`) instead of leaving the host in front of "Not finished" with nothing happening.
 */
export function usePayoutAccount(onReady?: () => void) {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectPayoutAccount);
  const state = useAppSelector(selectPayoutAccountState);
  const busy = useAppSelector(selectPayoutAccountBusy);
  const error = useAppSelector(selectPayoutAccountError);
  const [onboarding, setOnboarding] = useState(false);
  const [awaitingProvider, setAwaitingProvider] = useState(false);
  const status = account?.status;
  const ready = status === "READY";
  const checking = awaitingProvider && !ready && !onboarding;

  useEffect(() => {
    dispatch(loadPayoutAccount());
  }, [dispatch]);

  // onReady runs when the account turns ready while this screen is open (after the form, a check, or a reload).
  const onReadyRef = useRef(onReady);
  const previousStatus = useRef(status);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);
  useEffect(() => {
    const before = previousStatus.current;
    previousStatus.current = status;
    if (before && before !== "READY" && status === "READY") onReadyRef.current?.();
  }, [status]);

  useEffect(() => {
    if (!checking) return;
    let checks = 0;
    const timer = setInterval(() => {
      checks += 1;
      dispatch(checkPayoutAccount());
      if (checks >= CHECKS) {
        clearInterval(timer);
        setAwaitingProvider(false);
      }
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [checking, dispatch]);

  const start = useCallback(async () => {
    setAwaitingProvider(false);
    if (account?.status === "NOT_STARTED") {
      await dispatch(openPayoutAccount()).unwrap();
    }
    setOnboarding(true);
  }, [account?.status, dispatch]);

  const finish = useCallback(async () => {
    setOnboarding(false);
    setAwaitingProvider(true);
    await dispatch(refreshPayoutAccount()).unwrap();
  }, [dispatch]);

  return {
    account,
    state,
    busy,
    error: error?.message ?? null,
    onboarding,
    ready,
    /** The provider is still checking what the host submitted; the account is read back every few seconds. */
    checking,
    start: () => start().catch(() => undefined),
    finish: () => finish().catch(() => undefined),
    reload: () => dispatch(loadPayoutAccount()),
  };
}
