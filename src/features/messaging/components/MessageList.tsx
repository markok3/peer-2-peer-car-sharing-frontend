"use client";

import { ArrowDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { useChatScroll } from "../hooks/useChatScroll";
import type { Message, PendingMessage } from "../models/Message";
import type { Participant } from "../models/Participant";
import type { ParticipantRole } from "../models/ParticipantRole";
import { formatChatDay } from "../models/messageTime";
import type { MessagingSide } from "../models/messagingSide";
import type { ChatItem } from "../store/messagingSelectors";
import { MessageBubble } from "./MessageBubble";
import { NoticeMessage } from "./NoticeMessage";
import { PendingBubble } from "./PendingBubble";

type MessageListProps = {
  conversationId: string;
  side: MessagingSide;
  myRole: ParticipantRole;
  /** The other side: their photo or initials next to their messages, their name in their photos' alt text. */
  counterpart: Participant;
  items: ChatItem[];
  hasMore: boolean;
  loadingOlder: boolean;
  /** Messages after my read marker: the count on the scroll-to-bottom button. */
  unreadCount: number;
  onLoadOlder: () => void;
  onBottomVisible: () => void;
  onReact: (message: Message, emoji: string) => void;
  onRetry: (pending: PendingMessage) => void;
  onDiscard: (pending: PendingMessage) => void;
};

/**
 * The chat history: older pages load as you scroll up (the view stays still), new messages follow you when you are at
 * the bottom, and a round button with the number of new messages takes you back down.
 */
export function MessageList(props: MessageListProps) {
  const { items, hasMore, loadingOlder, unreadCount, myRole, side } = props;
  const last = items.at(-1);
  const firstRow = items.find((item) => item.type !== "day");
  const { rootRef, topRef, atBottom, scrollToBottom } = useChatScroll({
    conversationId: props.conversationId,
    ready: true,
    firstKey: firstRow?.key,
    lastKey: last?.key,
    lastIsMine: last?.type === "pending" || (last?.type === "message" && last.mine),
    hasMore,
    loadingOlder,
    onLoadOlder: props.onLoadOlder,
    onBottomVisible: props.onBottomVisible,
  });

  return (
    <div className="relative min-h-0 flex-1">
      <ScrollArea ref={rootRef} className="h-full [&_[data-slot=scroll-area-viewport]>div]:!block">
        <div className="flex min-h-full min-w-0 flex-col px-3 pb-4 sm:px-5" role="log" aria-live="polite" aria-relevant="additions">
          <div ref={topRef} className="h-px" aria-hidden />
          <div className="flex justify-center py-3">
            {loadingOlder ? (
              <Spinner className="text-muted-foreground" aria-label="Loading earlier messages" />
            ) : !hasMore ? (
              <span className="text-caption text-muted-foreground">This is the start of your conversation</span>
            ) : null}
          </div>
          <div className="mt-auto flex flex-col">
            {items.map((item) => (
              <div key={item.key} data-chat-key={item.key}>
                {item.type === "day" ? (
                  <div className="mt-6 mb-2 flex justify-center">
                    <Badge variant="neutral-soft" className="font-normal">
                      {formatChatDay(item.day)}
                    </Badge>
                  </div>
                ) : item.type === "pending" ? (
                  <PendingBubble
                    pending={item.pending}
                    onRetry={() => props.onRetry(item.pending)}
                    onDiscard={() => props.onDiscard(item.pending)}
                  />
                ) : item.message.kind === "NOTICE" ? (
                  <NoticeMessage message={item.message} side={side} />
                ) : (
                  <MessageBubble
                    message={item.message}
                    mine={item.mine}
                    read={item.read}
                    continued={item.continued}
                    showMeta={item.showMeta}
                    myRole={myRole}
                    sender={item.mine ? undefined : props.counterpart}
                    senderName={item.mine ? "you" : props.counterpart.name}
                    onReact={(emoji) => props.onReact(item.message, emoji)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>
      {!atBottom && (
        <Button
          variant="overlay"
          size="icon"
          className="absolute right-4 bottom-4 rounded-full border shadow-md"
          aria-label={unreadCount > 0 ? `Scroll to the newest message, ${unreadCount} new` : "Scroll to the newest message"}
          onClick={() => scrollToBottom()}
        >
          <ArrowDown />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-1 h-5 min-w-5 rounded-full px-1.5 tabular-nums">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      )}
    </div>
  );
}
