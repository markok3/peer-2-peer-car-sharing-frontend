import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as messagingApi from "../api/messagingApi";
import type { Reaction } from "../models/Message";
import type { AttachedPhoto } from "../models/MessagePhoto";

/** Wraps a server action into a thunk that rejects with the API error. */
function apiThunk<Arg, Result>(type: string, call: (arg: Arg) => Promise<Result>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

/** My inbox. */
export const loadInbox = createAppAsyncThunk("messaging/loadInbox", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(messagingApi.getInbox());
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

/** A conversation and its latest page of messages, when it opens (and again after a reconnect). */
export const openConversation = apiThunk("messaging/openConversation", (conversationId: string) =>
  unwrap(messagingApi.openConversation(conversationId)),
);

/** The page above the oldest loaded message (infinite scroll up). Skipped while one loads or when none is left. */
export const loadOlderMessages = createAppAsyncThunk(
  "messaging/loadOlderMessages",
  async (conversationId: string, { getState, rejectWithValue }) => {
    const thread = getState().messaging.threads[conversationId];
    try {
      return await unwrap(messagingApi.getMessages(conversationId, thread?.oldestSequence ?? undefined));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  {
    condition: (conversationId, { getState }) => {
      const thread = getState().messaging.threads[conversationId];
      return Boolean(thread && thread.hasMore && !thread.loadingOlder && thread.oldestSequence !== null);
    },
  },
);

/** Sends a text; it shows at once as pending (keyed by the thunk's request id) until the API answers. */
export const sendMessage = apiThunk(
  "messaging/sendMessage",
  ({ conversationId, text, photos }: { conversationId: string; text: string; photos: AttachedPhoto[] }) =>
    unwrap(messagingApi.sendMessage(conversationId, text, photos.map((photo) => photo.imageId))),
);

type ReactionArg = {
  conversationId: string;
  messageId: string;
  /** The new reaction, or null to take mine back. */
  emoji: string | null;
  /** The message's reactions before, to undo the optimistic change if the API refuses. */
  previous: Reaction[];
};

/** Puts, replaces or removes my reaction; shown at once. */
export const setReaction = apiThunk(
  "messaging/setReaction",
  ({ conversationId, messageId, emoji }: ReactionArg) =>
    unwrap(messagingApi.setReaction(conversationId, messageId, emoji)),
);

/** Moves my read marker; skipped when it would not move. */
export const markConversationRead = createAppAsyncThunk(
  "messaging/markConversationRead",
  async ({ conversationId, upToSequence }: { conversationId: string; upToSequence: number }, { rejectWithValue }) => {
    try {
      return await unwrap(messagingApi.markRead(conversationId, upToSequence));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  {
    condition: ({ conversationId, upToSequence }, { getState }) => {
      const conversation = getState().messaging.conversations[conversationId];
      return Boolean(conversation && upToSequence > conversation.myLastReadSequence);
    },
  },
);

/** The conversation id of my conversation with a host or renter (from a trip page). */
export const findConversationWith = apiThunk("messaging/findConversationWith", (counterpartId: string) =>
  unwrap(messagingApi.findConversationWith(counterpartId)),
);

/**
 * After the WebSocket reconnects, pushes may have been missed: reload the inbox and every open conversation's latest
 * page (merged with what is loaded).
 */
export const refreshAfterReconnect = createAppAsyncThunk(
  "messaging/refreshAfterReconnect",
  async (_: void, { dispatch, getState }) => {
    const open = Object.entries(getState().messaging.threads)
      .filter(([, thread]) => thread.status === "loaded")
      .map(([conversationId]) => conversationId);
    await dispatch(loadInbox());
    for (const conversationId of open) {
      await dispatch(openConversation(conversationId));
    }
  },
);
