"use client";

import { useEffect } from "react";
import { unwrap } from "@/lib/api/apiResult";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getRealtimeTicket } from "../api/messagingApi";
import { connectRealtime } from "../api/realtimeClient";
import type { RealtimeEvent } from "../models/RealtimeEvent";
import { selectConnection } from "../store/messagingSelectors";
import {
  connectionChanged,
  conversationStarted,
  messageReceived,
  presenceChanged,
  reactionsChanged,
  readMarkerMoved,
} from "../store/messagingSlice";
import { refreshAfterReconnect } from "../store/messagingThunks";

/**
 * Keeps the messaging WebSocket open while the inbox is on screen and turns every push into a store update (new
 * messages, reactions, read markers, presence, new conversations). After a reconnect it reloads what is shown.
 * Mounted once by the inbox layout, so moving between conversations keeps the connection.
 */
export function useRealtimeMessaging() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const apply = (event: RealtimeEvent) => {
      switch (event.type) {
        case "MESSAGE_SENT":
          dispatch(messageReceived(event.payload));
          break;
        case "REACTION_CHANGED":
          dispatch(reactionsChanged(event.payload));
          break;
        case "CONVERSATION_READ":
          dispatch(readMarkerMoved(event.payload));
          break;
        case "PRESENCE_CHANGED":
          dispatch(presenceChanged(event.payload));
          break;
        case "CONVERSATION_STARTED":
          dispatch(conversationStarted(event.payload));
          break;
      }
    };
    const connection = connectRealtime({
      getTicket: () => unwrap(getRealtimeTicket()),
      onEvent: apply,
      onStateChange: (state) => dispatch(connectionChanged(state)),
      onReconnected: () => void dispatch(refreshAfterReconnect()),
    });
    return () => connection.disconnect();
  }, [dispatch]);

  return useAppSelector(selectConnection);
}
