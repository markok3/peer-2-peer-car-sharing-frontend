"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { unwrap } from "@/lib/api/apiResult";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { getRealtimeTicket } from "../api/messagingApi";
import { listenToRealtime } from "../api/realtimeConnection";
import type { Conversation } from "../models/Conversation";
import type { Message } from "../models/Message";
import type { RealtimeEvent } from "../models/RealtimeEvent";
import { messagePreview } from "../models/messagePreview";
import { conversationPath, type MessagingSide } from "../models/messagingSide";
import { selectConnection } from "../store/messagingSelectors";
import {
  connectionChanged,
  conversationStarted,
  messageReceived,
  messageUpdated,
  presenceChanged,
  readMarkerMoved,
} from "../store/messagingSlice";
import { refreshAfterReconnect } from "../store/messagingThunks";

const getTicket = () => unwrap(getRealtimeTicket());

/**
 * Keeps the messaging WebSocket open on every page while a renter or host is signed in (mounted by `MessagingLive`)
 * and turns every push into a store update: new messages, changed messages, read markers, presence, new
 * conversations. Tells the user with a toast when a booking opens a conversation or the counterpart writes in a
 * conversation that is not on screen. After a reconnect it reloads what is shown.
 */
export function useRealtimeMessaging(side: MessagingSide) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const open = (conversationId: string) => router.push(conversationPath(side, conversationId));
    const onScreen = (conversationId: string) => pathnameRef.current === conversationPath(side, conversationId);

    const announceConversation = (conversation: Conversation) => {
      toast(`New conversation with ${conversation.counterpart.name}`, {
        id: `conversation-${conversation.id}`,
        description: conversation.lastMessagePreview ?? undefined,
        action: { label: "Open", onClick: () => open(conversation.id) },
      });
    };

    const announceMessage = (message: Message) => {
      const conversation = store.getState().messaging.conversations[message.conversationId];
      const fromCounterpart = message.kind === "TEXT" && message.senderRole !== conversation?.myRole;
      if (!conversation || !fromCounterpart || onScreen(message.conversationId)) {
        return;
      }
      toast(conversation.counterpart.name, {
        id: `message-${message.id}`,
        description: messagePreview(message),
        action: { label: "Open", onClick: () => open(message.conversationId) },
      });
    };

    const apply = (event: RealtimeEvent) => {
      switch (event.type) {
        case "MESSAGE_SENT":
          dispatch(messageReceived(event.payload));
          announceMessage(event.payload);
          break;
        case "REACTION_CHANGED":
        case "MESSAGE_UPDATED":
          dispatch(messageUpdated(event.payload));
          break;
        case "CONVERSATION_READ":
          dispatch(readMarkerMoved(event.payload));
          break;
        case "PRESENCE_CHANGED":
          dispatch(presenceChanged(event.payload));
          break;
        case "CONVERSATION_STARTED":
          dispatch(conversationStarted(event.payload));
          announceConversation(event.payload);
          break;
      }
    };
    return listenToRealtime(getTicket, {
      onEvent: apply,
      onStateChange: (state) => dispatch(connectionChanged(state)),
      onReconnected: () => void dispatch(refreshAfterReconnect()),
    });
  }, [dispatch, store, router, side]);

  return useAppSelector(selectConnection);
}
