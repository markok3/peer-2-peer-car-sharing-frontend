"use client";

import { useAppSelector } from "@/store/hooks";
import { selectTotalUnread } from "../store/messagingSelectors";
import { useHydrated } from "./useHydrated";

/**
 * Unread messages over all my conversations, kept current by the real-time connection (`MessagingLive`). 0 until the
 * component hydrated, like the server-rendered HTML.
 */
export function useUnreadMessages(): number {
  const unread = useAppSelector(selectTotalUnread);
  return useHydrated() ? unread : 0;
}
