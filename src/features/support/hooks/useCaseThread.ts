"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCaseThread, selectSupportCase } from "../store/supportSelectors";
import { loadCaseThread, loadOlderMessages, markCaseRead, solveCase } from "../store/supportThunks";
import { usePolling } from "./usePolling";

/** How often an open case page asks for new messages. */
const THREAD_POLL_MS = 5_000;

/**
 * A case page: the case and its thread, new messages every few seconds while the page is visible, the read marker
 * moved forward when a new reply is shown, older messages on demand and "My problem is solved".
 */
export function useCaseThread(caseId: string) {
  const dispatch = useAppDispatch();
  const supportCase = useAppSelector((state) => selectSupportCase(state, caseId));
  const thread = useAppSelector((state) => selectCaseThread(state, caseId));
  const [solving, setSolving] = useState(false);

  const load = useCallback(() => void dispatch(loadCaseThread({ caseId })), [dispatch, caseId]);
  const poll = useCallback(() => void dispatch(loadCaseThread({ caseId, silent: true })), [dispatch, caseId]);

  useEffect(load, [load]);
  usePolling(poll, THREAD_POLL_MS, supportCase?.status !== "CLOSED");

  const lastSequence = supportCase?.lastSequence ?? 0;
  const lastRead = supportCase?.lastReadSequence ?? 0;
  useEffect(() => {
    if (thread?.status === "loaded" && lastSequence > lastRead && document.visibilityState === "visible") {
      void dispatch(markCaseRead({ caseId, upToSequence: lastSequence }));
    }
  }, [dispatch, caseId, thread?.status, lastSequence, lastRead]);

  const oldestSequence = thread?.oldestSequence ?? null;
  const loadOlder = useCallback(() => {
    if (oldestSequence) {
      void dispatch(loadOlderMessages({ caseId, before: oldestSequence }));
    }
  }, [dispatch, caseId, oldestSequence]);

  const solve = useCallback(async () => {
    setSolving(true);
    try {
      await dispatch(solveCase(caseId)).unwrap();
      toast.success("Glad it's sorted. We've marked your request as solved.");
    } catch (error) {
      toast.error((error as ApiError).message ?? "That didn't work. Try again.");
    } finally {
      setSolving(false);
    }
  }, [dispatch, caseId]);

  const loaded = thread?.status === "loaded" && supportCase !== undefined;
  return {
    supportCase: loaded ? supportCase : null,
    messages: thread?.messages ?? [],
    hasMore: thread?.hasMore ?? false,
    loadingOlder: thread?.loadingOlder ?? false,
    loading: !loaded && thread?.status !== "failed",
    failed: thread?.status === "failed",
    notFound: thread?.error?.status === 404,
    errorMessage: thread?.error?.message ?? null,
    retry: load,
    loadOlder,
    solve,
    solving,
  };
}
