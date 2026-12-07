"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectUnreadCases } from "../store/supportSelectors";
import { loadUnreadCases } from "../store/supportThunks";
import { usePolling } from "./usePolling";

const subscribe = () => () => {};

/** Requests with a reply I haven't read, checked every minute; 0 until hydrated, like the server-rendered HTML. */
export function useSupportUnread(): number {
  const dispatch = useAppDispatch();
  const unread = useAppSelector(selectUnreadCases);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const refresh = useCallback(() => void dispatch(loadUnreadCases()), [dispatch]);

  useEffect(refresh, [refresh]);
  usePolling(refresh, 60_000);

  return hydrated ? unread : 0;
}
