"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectInbox,
  selectInboxError,
  selectInboxStale,
  selectInboxStatus,
} from "../store/messagingSelectors";
import { loadInbox } from "../store/messagingThunks";

/** My conversations for the inbox list, loaded once and again when a push mentions one the list doesn't have. */
export function useInbox() {
  const dispatch = useAppDispatch();
  const conversations = useAppSelector(selectInbox);
  const status = useAppSelector(selectInboxStatus);
  const error = useAppSelector(selectInboxError);
  const stale = useAppSelector(selectInboxStale);

  useEffect(() => {
    if (status === "idle" || stale) {
      void dispatch(loadInbox());
    }
  }, [dispatch, status, stale]);

  const retry = useCallback(() => void dispatch(loadInbox()), [dispatch]);

  return {
    conversations,
    loading: status === "idle" || status === "loading",
    errorMessage: status === "failed" ? (error?.message ?? "We couldn't load your messages.") : null,
    retry,
  };
}
