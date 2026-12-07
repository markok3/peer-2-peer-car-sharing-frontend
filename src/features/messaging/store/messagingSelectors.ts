import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import type { Conversation } from "../models/Conversation";
import type { Message, PendingMessage } from "../models/Message";
import type { Thread } from "./messagingSlice";

const selectMessaging = (state: RootState) => state.messaging;

export const selectConnection = (state: RootState) => state.messaging.connection;
export const selectMessagingError = (state: RootState) => state.messaging.error;
export const selectInboxStatus = (state: RootState) => state.messaging.inboxStatus;
export const selectInboxError = (state: RootState) => state.messaging.inboxError;
export const selectInboxStale = (state: RootState) => state.messaging.inboxStale;

/** My conversations, newest activity first. */
export const selectInbox = createSelector([selectMessaging], (messaging): Conversation[] =>
  Object.values(messaging.conversations).sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt)),
);

/** Unread messages over all my conversations (the badge in the navigation). */
export const selectTotalUnread = createSelector([selectInbox], (conversations) =>
  conversations.reduce((total, conversation) => total + conversation.unreadCount, 0),
);

export const selectConversation = (state: RootState, conversationId: string): Conversation | undefined =>
  state.messaging.conversations[conversationId];

const NO_THREAD: Thread = {
  messages: [],
  pending: [],
  hasMore: false,
  oldestSequence: null,
  status: "idle",
  loadingOlder: false,
  error: null,
};

export const selectThread = (state: RootState, conversationId: string): Thread =>
  state.messaging.threads[conversationId] ?? NO_THREAD;

/** One row of the chat: a day separator, a message (with what the bubble needs) or my pending message. */
export type ChatItem =
  | { type: "day"; key: string; day: string }
  | {
      type: "message";
      key: string;
      message: Message;
      mine: boolean;
      /** The other side has read it (my messages only). */
      read: boolean;
      /** The previous row is a message from the same sender: tighten the spacing, hide the repeated name. */
      continued: boolean;
      /** Show the time and ticks: the next row isn't a message from the same sender in the same minute. */
      showMeta: boolean;
    }
  | { type: "pending"; key: string; pending: PendingMessage };

const minuteOf = (iso: string) => iso.slice(0, 16);

const dayOf = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

/** The rows of a conversation's chat: day separators, messages with their read state, then my pending messages. */
export const makeSelectChatItems = () =>
  createSelector(
    [selectThread, selectConversation],
    (thread, conversation): ChatItem[] => {
      if (!conversation) {
        return [];
      }
      const items: ChatItem[] = [];
      let lastDay: string | null = null;
      let lastSender: string | null = null;
      for (const message of thread.messages) {
        const day = dayOf(message.sentAt);
        if (day !== lastDay) {
          items.push({ type: "day", key: `day-${day}`, day: message.sentAt });
          lastDay = day;
          lastSender = null;
        }
        const mine = message.senderRole === conversation.myRole;
        items.push({
          type: "message",
          key: message.id,
          message,
          mine,
          read: mine && conversation.counterpart.lastReadSequence >= message.sequence,
          continued: message.kind === "TEXT" && lastSender === message.senderRole,
          showMeta: true,
        });
        lastSender = message.kind === "TEXT" ? message.senderRole : null;
      }
      // Time and ticks only under the last message of a burst, as in allchat.
      items.forEach((item, index) => {
        const next = items[index + 1];
        if (item.type === "message" && next?.type === "message" && next.continued) {
          item.showMeta =
            minuteOf(next.message.sentAt) !== minuteOf(item.message.sentAt) || next.read !== item.read;
        }
      });
      thread.pending.forEach((pending) => items.push({ type: "pending", key: pending.tempId, pending }));
      return items;
    },
  );
