"use client";

import { useCallback, useEffect, useState } from "react";
import { useUnreadMessages } from "@/features/messaging";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toIsoDate } from "../models/dates";
import {
  selectAgenda,
  selectAttentionItems,
  selectDashboardCars,
  selectDashboardError,
  selectDashboardState,
  selectHeadline,
  selectMoneySummary,
} from "../store/dashboardSelectors";
import { loadHostDashboard } from "../store/dashboardThunks";

/** The host's Dashboard: what needs doing now. Loads on every visit; unread messages come live from messaging. */
export function useHostDashboard() {
  const dispatch = useAppDispatch();
  // The browser's today, fixed for the visit (the agenda's "Today" and "Tomorrow").
  const [today] = useState(() => toIsoDate(new Date()));
  const unreadMessages = useUnreadMessages();
  const state = useAppSelector(selectDashboardState);
  const error = useAppSelector(selectDashboardError);
  const headline = useAppSelector(selectHeadline);
  const attention = useAppSelector((root) => selectAttentionItems(root, unreadMessages));
  const agenda = useAppSelector((root) => selectAgenda(root, today));
  const money = useAppSelector(selectMoneySummary);
  const cars = useAppSelector((root) => selectDashboardCars(root, today));
  const load = useCallback(() => dispatch(loadHostDashboard()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    loading: state === "idle" || state === "loading",
    failed: state === "error",
    errorMessage: error?.message ?? null,
    headline,
    attention,
    agenda,
    money,
    cars,
    retry: load,
  };
}
