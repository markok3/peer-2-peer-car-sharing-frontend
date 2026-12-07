"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectGroupedCases, selectSupportList } from "../store/supportSelectors";
import { loadMyCases } from "../store/supportThunks";
import { usePolling } from "./usePolling";

/** My support requests for the list page, refreshed every minute while it is open. */
export function useSupportCases() {
  const dispatch = useAppDispatch();
  const list = useAppSelector(selectSupportList);
  const grouped = useAppSelector(selectGroupedCases);
  const retry = useCallback(() => void dispatch(loadMyCases()), [dispatch]);

  useEffect(retry, [retry]);
  usePolling(retry, 60_000);

  return {
    active: grouped.active,
    done: grouped.done,
    loading: list.status === "idle" || (list.status === "loading" && list.cases.length === 0),
    failed: list.status === "failed" && list.cases.length === 0,
    errorMessage: list.error?.message ?? null,
    retry,
  };
}
