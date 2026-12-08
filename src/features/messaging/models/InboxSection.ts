import type { ReactNode } from "react";

/** One row another feature adds to the inbox, sorted in with the conversations by its last activity. */
export type InboxRow = { key: string; lastActivityAt: string; row: ReactNode };

/**
 * Rows of another kind that the inbox shows next to the trip chats, under a filter of their own (support requests,
 * support v6 slice 4). The page builds it from the other feature and passes it in, so messaging never imports it.
 */
export type InboxSection = {
  /** The filter's name ("Support"). */
  label: string;
  rows: InboxRow[];
  loading: boolean;
  /** How many of them have news, shown on the filter. */
  unread: number;
  /** Shown when the filter has nothing. */
  empty: ReactNode;
};

/** The inbox filters: everything, the trip chats only, or the other section only. */
export type InboxFilter = "all" | "trips" | "section";

/** `?filter=` as links write it (`support` opens the section). */
export const filterFromParam = (param: string | null): InboxFilter | null =>
  param === "all" ? "all" : param === "trips" ? "trips" : param === "support" ? "section" : null;
