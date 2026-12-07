import type { ConnectionState, RealtimeEvent, RealtimeTicket } from "../models/RealtimeEvent";
import { connectRealtime } from "./realtimeClient";

type RealtimeListener = {
  onEvent: (event: RealtimeEvent) => void;
  onStateChange: (state: ConnectionState) => void;
  onReconnected: () => void;
};

/** How long the connection stays open after the last page using it went away (a page change mounts the next one). */
const CLOSE_DELAY_MS = 5_000;

let connection: { disconnect: () => void } | null = null;
let state: ConnectionState = "idle";
let closeTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<RealtimeListener>();

/**
 * The one messaging connection of this browser tab, shared by every component that listens (v2: it stays open on
 * every page while a renter or host is signed in). Opened by the first listener and closed a few seconds after the
 * last one left, so moving between pages keeps it (and the counterpart doesn't see us go offline and back).
 *
 * @returns stops listening
 */
export function listenToRealtime(getTicket: () => Promise<RealtimeTicket>, listener: RealtimeListener): () => void {
  listeners.add(listener);
  listener.onStateChange(state);
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  connection ??= connectRealtime({
    getTicket,
    onEvent: (event) => listeners.forEach((each) => each.onEvent(event)),
    onStateChange: (next) => {
      state = next;
      listeners.forEach((each) => each.onStateChange(next));
    },
    onReconnected: () => listeners.forEach((each) => each.onReconnected()),
  });
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && !closeTimer) {
      closeTimer = setTimeout(() => {
        closeTimer = null;
        if (listeners.size === 0) {
          connection?.disconnect();
          connection = null;
          state = "idle";
        }
      }, CLOSE_DELAY_MS);
    }
  };
}
