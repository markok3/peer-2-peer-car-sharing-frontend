import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { Conversation } from "../models/Conversation";
import type { Message, PendingMessage } from "../models/Message";
import type { ConnectionState, PresenceUpdate, ReadMarker } from "../models/RealtimeEvent";
import { keepKnownPhotos } from "../models/MessagePhoto";
import { messagePreview } from "../models/messagePreview";
import {
  findConversationWith,
  loadInbox,
  loadOlderMessages,
  markConversationRead,
  openConversation,
  sendMessage,
  setReaction,
} from "./messagingThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

/** The loaded part of one conversation's history. */
export type Thread = {
  /** Sorted by sequence, no duplicates. */
  messages: Message[];
  /** My messages on their way to the API. */
  pending: PendingMessage[];
  hasMore: boolean;
  oldestSequence: number | null;
  status: Loadable;
  loadingOlder: boolean;
  error: ApiError | null;
};

export type MessagingState = {
  conversations: Record<string, Conversation>;
  inboxStatus: Loadable;
  inboxError: ApiError | null;
  /** A push mentioned a conversation the inbox does not have yet: reload the inbox. */
  inboxStale: boolean;
  threads: Record<string, Thread>;
  connection: ConnectionState;
  /** The latest failed change (send, reaction), for a toast. */
  error: ApiError | null;
};

const initialState: MessagingState = {
  conversations: {},
  inboxStatus: "idle",
  inboxError: null,
  inboxStale: false,
  threads: {},
  connection: "idle",
  error: null,
};

const emptyThread = (): Thread => ({
  messages: [],
  pending: [],
  hasMore: false,
  oldestSequence: null,
  status: "idle",
  loadingOlder: false,
  error: null,
});

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

/** A newer copy of a message, without letting its photos go back to "processing". */
function updated(known: Message | undefined, incoming: Message): Message {
  return known ? { ...incoming, photos: keepKnownPhotos(known.photos, incoming.photos) } : incoming;
}

/** Adds or replaces messages by id, keeping the list sorted by sequence. */
function upsertMessages(thread: Thread, incoming: Message[]) {
  const byId = new Map(thread.messages.map((message) => [message.id, message]));
  incoming.forEach((message) => byId.set(message.id, updated(byId.get(message.id), message)));
  thread.messages = [...byId.values()].sort((a, b) => a.sequence - b.sequence);
}

/** The inbox line and counters of a conversation after one of its messages arrived. */
function applyMessageToConversation(conversation: Conversation, message: Message) {
  if (message.sequence >= conversation.lastSequence) {
    conversation.lastSequence = message.sequence;
    conversation.lastMessagePreview = messagePreview(message);
    conversation.lastMessageSender = message.senderRole;
    conversation.lastActivityAt = message.sentAt;
  }
  if (message.senderRole === conversation.myRole) {
    conversation.myLastReadSequence = Math.max(conversation.myLastReadSequence, message.sequence);
  }
  conversation.unreadCount = Math.max(0, conversation.lastSequence - conversation.myLastReadSequence);
}

function messageArrived(state: MessagingState, message: Message) {
  const thread = state.threads[message.conversationId];
  if (thread && thread.status === "loaded") {
    upsertMessages(thread, [message]);
  }
  const conversation = state.conversations[message.conversationId];
  if (conversation) {
    applyMessageToConversation(conversation, message);
  } else {
    state.inboxStale = true;
  }
}

const messagingSlice = createSlice({
  name: "messaging",
  initialState,
  reducers: {
    connectionChanged(state, action: PayloadAction<ConnectionState>) {
      state.connection = action.payload;
    },
    /** Pushed: a new message (mine from another tab, theirs, or a booking notice). */
    messageReceived(state, action: PayloadAction<Message>) {
      messageArrived(state, action.payload);
    },
    /** Pushed: a loaded message changed (someone's reaction, or a photo was processed or rejected). */
    messageUpdated(state, action: PayloadAction<Message>) {
      const thread = state.threads[action.payload.conversationId];
      const index = thread?.messages.findIndex((message) => message.id === action.payload.id) ?? -1;
      if (thread && index >= 0) {
        thread.messages[index] = updated(thread.messages[index], action.payload);
      }
    },
    /** Pushed: a read marker moved (theirs turns my ticks into "read"; mine from another tab clears unread). */
    readMarkerMoved(state, action: PayloadAction<ReadMarker>) {
      const conversation = state.conversations[action.payload.conversationId];
      if (!conversation) {
        return;
      }
      if (action.payload.role === conversation.myRole) {
        conversation.myLastReadSequence = Math.max(conversation.myLastReadSequence, action.payload.upToSequence);
        conversation.unreadCount = Math.max(0, conversation.lastSequence - conversation.myLastReadSequence);
      } else {
        conversation.counterpart.lastReadSequence = Math.max(
          conversation.counterpart.lastReadSequence,
          action.payload.upToSequence,
        );
      }
    },
    /** Pushed: a counterpart came online or went offline (in every conversation with them). */
    presenceChanged(state, action: PayloadAction<PresenceUpdate>) {
      Object.values(state.conversations)
        .filter((conversation) => conversation.counterpart.accountId === action.payload.accountId)
        .forEach((conversation) => {
          conversation.counterpart.online = action.payload.online;
          conversation.counterpart.lastSeenAt = action.payload.lastSeenAt;
        });
    },
    /** Pushed: a booking opened a new conversation. */
    conversationStarted(state, action: PayloadAction<Conversation>) {
      state.conversations[action.payload.id] = action.payload;
    },
    /** Drops a failed pending message (the user chose not to retry). */
    pendingDiscarded(state, action: PayloadAction<{ conversationId: string; tempId: string }>) {
      const thread = state.threads[action.payload.conversationId];
      if (thread) {
        thread.pending = thread.pending.filter((pending) => pending.tempId !== action.payload.tempId);
      }
    },
    clearMessagingError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadInbox.pending, (state) => {
        state.inboxStatus = state.inboxStatus === "loaded" ? "loaded" : "loading";
        state.inboxError = null;
        state.inboxStale = false;
      })
      .addCase(loadInbox.fulfilled, (state, action) => {
        state.inboxStatus = "loaded";
        action.payload.forEach((conversation) => {
          state.conversations[conversation.id] = conversation;
        });
      })
      .addCase(loadInbox.rejected, (state, action) => {
        state.inboxStatus = "failed";
        state.inboxError = toError(action.payload, action.error.message);
      })
      .addCase(openConversation.pending, (state, action) => {
        const thread = (state.threads[action.meta.arg] ??= emptyThread());
        thread.status = thread.status === "loaded" ? "loaded" : "loading";
        thread.error = null;
      })
      .addCase(openConversation.fulfilled, (state, action) => {
        const { conversation, page } = action.payload;
        state.conversations[conversation.id] = conversation;
        const thread = (state.threads[conversation.id] ??= emptyThread());
        const firstLoad = thread.status !== "loaded" || thread.messages.length === 0;
        upsertMessages(thread, page.messages);
        if (firstLoad) {
          thread.hasMore = page.hasMore;
          thread.oldestSequence = page.oldestSequence;
        }
        thread.status = "loaded";
      })
      .addCase(openConversation.rejected, (state, action) => {
        const thread = (state.threads[action.meta.arg] ??= emptyThread());
        thread.status = thread.status === "loaded" ? "loaded" : "failed";
        thread.error = toError(action.payload, action.error.message);
      })
      .addCase(loadOlderMessages.pending, (state, action) => {
        const thread = state.threads[action.meta.arg];
        if (thread) {
          thread.loadingOlder = true;
        }
      })
      .addCase(loadOlderMessages.fulfilled, (state, action) => {
        const thread = state.threads[action.meta.arg];
        if (thread) {
          thread.loadingOlder = false;
          upsertMessages(thread, action.payload.messages);
          thread.hasMore = action.payload.hasMore;
          thread.oldestSequence = action.payload.oldestSequence ?? thread.oldestSequence;
        }
      })
      .addCase(loadOlderMessages.rejected, (state, action) => {
        const thread = state.threads[action.meta.arg];
        if (thread) {
          thread.loadingOlder = false;
          thread.error = toError(action.payload, action.error.message);
        }
      })
      .addCase(sendMessage.pending, (state, action) => {
        const { conversationId, text, photos } = action.meta.arg;
        const thread = (state.threads[conversationId] ??= emptyThread());
        thread.pending.push({
          tempId: action.meta.requestId,
          conversationId,
          text,
          photos,
          sentAt: new Date().toISOString(),
          failed: false,
        });
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        const thread = state.threads[action.meta.arg.conversationId];
        if (thread) {
          thread.pending = thread.pending.filter((pending) => pending.tempId !== action.meta.requestId);
        }
        messageArrived(state, action.payload);
      })
      .addCase(sendMessage.rejected, (state, action) => {
        const pending = state.threads[action.meta.arg.conversationId]?.pending.find(
          (candidate) => candidate.tempId === action.meta.requestId,
        );
        if (pending) {
          pending.failed = true;
        }
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(setReaction.pending, (state, action) => {
        const { conversationId, messageId, emoji } = action.meta.arg;
        const myRole = state.conversations[conversationId]?.myRole;
        const message = state.threads[conversationId]?.messages.find((candidate) => candidate.id === messageId);
        if (message && myRole) {
          message.reactions = message.reactions.filter((reaction) => reaction.role !== myRole);
          if (emoji) {
            message.reactions.push({ role: myRole, emoji });
          }
        }
      })
      .addCase(setReaction.fulfilled, (state, action) => {
        const thread = state.threads[action.payload.conversationId];
        const index = thread?.messages.findIndex((message) => message.id === action.payload.id) ?? -1;
        if (thread && index >= 0) {
          thread.messages[index] = updated(thread.messages[index], action.payload);
        }
      })
      .addCase(setReaction.rejected, (state, action) => {
        const { conversationId, messageId, previous } = action.meta.arg;
        const message = state.threads[conversationId]?.messages.find((candidate) => candidate.id === messageId);
        if (message) {
          message.reactions = previous;
        }
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(markConversationRead.pending, (state, action) => {
        const conversation = state.conversations[action.meta.arg.conversationId];
        if (conversation) {
          conversation.myLastReadSequence = Math.max(conversation.myLastReadSequence, action.meta.arg.upToSequence);
          conversation.unreadCount = Math.max(0, conversation.lastSequence - conversation.myLastReadSequence);
        }
      })
      .addCase(markConversationRead.fulfilled, (state, action) => {
        state.conversations[action.payload.id] = action.payload;
      })
      .addCase(findConversationWith.fulfilled, (state, action) => {
        state.conversations[action.payload.id] = action.payload;
      });
  },
});

export const {
  connectionChanged,
  messageReceived,
  messageUpdated,
  readMarkerMoved,
  presenceChanged,
  conversationStarted,
  pendingDiscarded,
  clearMessagingError,
} = messagingSlice.actions;
export const messagingReducer = messagingSlice.reducer;
