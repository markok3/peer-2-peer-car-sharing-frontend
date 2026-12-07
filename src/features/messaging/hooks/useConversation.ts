"use client";

import { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Message, PendingMessage } from "../models/Message";
import type { OutgoingMessage } from "./useComposer";
import {
  makeSelectChatItems,
  selectConversation,
  selectMessagingError,
  selectThread,
} from "../store/messagingSelectors";
import { clearMessagingError, pendingDiscarded } from "../store/messagingSlice";
import {
  loadOlderMessages,
  markConversationRead,
  openConversation,
  sendMessage,
  setReaction,
} from "../store/messagingThunks";

/**
 * One conversation on screen: its header data, the chat rows, older pages, sending, reactions and the read marker.
 * Sending and reacting show at once and are undone (or marked failed) if the API refuses.
 */
export function useConversation(conversationId: string) {
  const dispatch = useAppDispatch();
  const selectItems = useMemo(() => makeSelectChatItems(), []);
  const conversation = useAppSelector((state) => selectConversation(state, conversationId));
  const thread = useAppSelector((state) => selectThread(state, conversationId));
  const items = useAppSelector((state) => selectItems(state, conversationId));
  const error = useAppSelector(selectMessagingError);

  useEffect(() => {
    void dispatch(openConversation(conversationId));
  }, [dispatch, conversationId]);

  useEffect(() => {
    if (error) {
      toast.error(error.message);
      dispatch(clearMessagingError());
    }
  }, [dispatch, error]);

  const lastSequence = thread.messages.at(-1)?.sequence ?? 0;

  const loadOlder = useCallback(() => void dispatch(loadOlderMessages(conversationId)), [dispatch, conversationId]);

  /** The newest message is on screen and the tab is visible: move my read marker to it. */
  const markSeen = useCallback(() => {
    if (lastSequence > 0) {
      void dispatch(markConversationRead({ conversationId, upToSequence: lastSequence }));
    }
  }, [dispatch, conversationId, lastSequence]);

  const send = useCallback(
    ({ text, photos }: OutgoingMessage) => void dispatch(sendMessage({ conversationId, text, photos })),
    [dispatch, conversationId],
  );

  const retry = useCallback(
    (pending: PendingMessage) => {
      dispatch(pendingDiscarded({ conversationId, tempId: pending.tempId }));
      void dispatch(sendMessage({ conversationId, text: pending.text, photos: pending.photos }));
    },
    [dispatch, conversationId],
  );

  const discard = useCallback(
    (pending: PendingMessage) => dispatch(pendingDiscarded({ conversationId, tempId: pending.tempId })),
    [dispatch, conversationId],
  );

  /** Picks a reaction; picking my current one again takes it back. */
  const react = useCallback(
    (message: Message, emoji: string) => {
      const mine = message.reactions.find((reaction) => reaction.role === conversation?.myRole);
      void dispatch(
        setReaction({
          conversationId,
          messageId: message.id,
          emoji: mine?.emoji === emoji ? null : emoji,
          previous: message.reactions,
        }),
      );
    },
    [dispatch, conversationId, conversation?.myRole],
  );

  const reload = useCallback(() => void dispatch(openConversation(conversationId)), [dispatch, conversationId]);

  return {
    conversation,
    items,
    ready: thread.status === "loaded" && Boolean(conversation),
    failed: thread.status === "failed",
    errorMessage: thread.error?.message ?? null,
    hasMore: thread.hasMore,
    loadingOlder: thread.loadingOlder,
    loadOlder,
    markSeen,
    send,
    retry,
    discard,
    react,
    reload,
  };
}
