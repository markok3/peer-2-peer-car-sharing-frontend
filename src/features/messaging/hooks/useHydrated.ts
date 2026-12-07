"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while the server renders and while the browser hydrates that HTML, true afterwards. `MessagingLive` may fill
 * the store before a deeper part of the page hydrates (it streams in later), so what depends on the store renders as
 * the server did until then, and React finds the same HTML.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
