"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectSupportList } from "../store/supportSelectors";
import { loadMyCases } from "../store/supportThunks";
import { usePolling } from "./usePolling";

/** My support requests for the Messages inbox, refreshed every minute while it is open. */
export function useSupportCases() {
  const dispatch = useAppDispatch();
  const list = useAppSelector(selectSupportList);
  const retry = useCallback(() => void dispatch(loadMyCases()), [dispatch]);

  useEffect(retry, [retry]);
  usePolling(retry, 60_000);

  return {
    cases: list.cases,
    loading: list.status === "idle" || (list.status === "loading" && list.cases.length === 0),
    failed: list.status === "failed" && list.cases.length === 0,
    errorMessage: list.error?.message ?? null,
    retry,
  };
}
