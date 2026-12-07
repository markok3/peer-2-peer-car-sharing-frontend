"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectPerformancePeriod, selectPerformanceView } from "../store/dashboardSelectors";
import { loadHostPerformance } from "../store/dashboardThunks";

/** The periods the host can pick on the Performance tab, in calendar months (the current one included). */
export const PERFORMANCE_PERIODS = [
  { months: 3, label: "3 months" },
  { months: 6, label: "6 months" },
  { months: 12, label: "12 months" },
] as const;

/** The Performance tab: how the host's car sharing went over the picked period. */
export function useHostPerformance() {
  const dispatch = useAppDispatch();
  const [months, setMonths] = useState<number>(6);
  const period = useAppSelector((root) => selectPerformancePeriod(root, months));
  const view = useAppSelector((root) => selectPerformanceView(root, months));

  useEffect(() => {
    dispatch(loadHostPerformance({ months }));
  }, [dispatch, months]);

  const retry = useCallback(() => dispatch(loadHostPerformance({ months, force: true })), [dispatch, months]);
  const pick = useCallback((value: string) => {
    const picked = Number(value);
    if (PERFORMANCE_PERIODS.some((option) => option.months === picked)) setMonths(picked);
  }, []);

  return {
    months,
    pick,
    loading: !view && period.state !== "error",
    failed: !view && period.state === "error",
    errorMessage: period.error?.message ?? null,
    view,
    retry,
  };
}
