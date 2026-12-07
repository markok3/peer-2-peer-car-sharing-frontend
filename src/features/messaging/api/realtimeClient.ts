import { Client, ReconnectionTimeMode } from "@stomp/stompjs";
import { env } from "@/config/env";
import type { ConnectionState, RealtimeEvent, RealtimeTicket } from "../models/RealtimeEvent";

type RealtimeHandlers = {
  /** A ticket for the next CONNECT (the API issues one per connection; each works once). */
  getTicket: () => Promise<RealtimeTicket>;
  onEvent: (event: RealtimeEvent) => void;
  onStateChange: (state: ConnectionState) => void;
  /** Connected again after losing the connection: reload what is on screen, pushes may have been missed. */
  onReconnected: () => void;
};

const DESTINATION = "/user/queue/messaging";

/**
 * The browser side of Messaging's real time: STOMP over a plain WebSocket to the API (`/ws`), authenticated by a
 * single-use ticket in the CONNECT frame (fetched again before every reconnect). Only listens: everything the user
 * does goes through the REST API. Reconnects with a growing delay (1 s up to 30 s); heartbeats every 10 s.
 */
export function connectRealtime(handlers: RealtimeHandlers): { disconnect: () => void } {
  let connectedBefore = false;
  const client = new Client({
    brokerURL: env.realtimeUrl,
    reconnectDelay: 1000,
    maxReconnectDelay: 30_000,
    reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
    heartbeatIncoming: 10_000,
    heartbeatOutgoing: 10_000,
    beforeConnect: async (stomp) => {
      handlers.onStateChange(connectedBefore ? "reconnecting" : "connecting");
      try {
        const ticket = await handlers.getTicket();
        stomp.connectHeaders = { ticket: ticket.ticket };
      } catch {
        stomp.connectHeaders = {};
      }
    },
    onConnect: () => {
      client.subscribe(DESTINATION, (frame) => {
        try {
          handlers.onEvent(JSON.parse(frame.body) as RealtimeEvent);
        } catch {
          // A frame we cannot read is skipped; the next reload shows the truth.
        }
      });
      handlers.onStateChange("connected");
      if (connectedBefore) {
        handlers.onReconnected();
      }
      connectedBefore = true;
    },
    onWebSocketClose: () => handlers.onStateChange(connectedBefore ? "reconnecting" : "connecting"),
  });
  client.activate();
  return {
    disconnect: () => {
      void client.deactivate();
      handlers.onStateChange("idle");
    },
  };
}
