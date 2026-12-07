"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectRenterAccount,
  selectRenterInitials,
  selectRentersBusy,
  selectRentersError,
} from "../store/rentersSelectors";
import { fetchRenterAccount } from "../store/rentersThunks";

/** The logged-in renter's account for the Settings tabs: loaded once when the tab opens. */
export function useRenterAccount() {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectRenterAccount);
  const initials = useAppSelector(selectRenterInitials);
  const busy = useAppSelector(selectRentersBusy);
  const error = useAppSelector(selectRentersError);
  const load = useCallback(() => dispatch(fetchRenterAccount()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return { account, initials, loading: account === null && busy, error: account ? null : error, reload: load };
}
