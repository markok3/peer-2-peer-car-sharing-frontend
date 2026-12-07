"use client";

import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import { useConversation } from "../hooks/useConversation";
import { inboxPath, type MessagingSide } from "../models/messagingSide";
import { selectConnection } from "../store/messagingSelectors";
import { ChatHeader } from "./ChatHeader";
import { Composer } from "./Composer";
import { MessageList } from "./MessageList";
import { ChatSkeleton } from "./MessagingSkeletons";

type ConversationPanelProps = { side: MessagingSide; conversationId: string };

/** One conversation: header with presence and trip, the history, and the message box. */
export function ConversationPanel({ side, conversationId }: ConversationPanelProps) {
  const chat = useConversation(conversationId);
  const connection = useAppSelector(selectConnection);
  const { conversation } = chat;

  if (!chat.ready || !conversation) {
    return chat.failed ? (
      <div className="p-4">
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{chat.errorMessage ?? "We couldn't open this conversation."}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={chat.reload}>
                Try again
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href={inboxPath(side)}>All messages</Link>
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    ) : (
      <ChatSkeleton />
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChatHeader conversation={conversation} side={side} connection={connection} />
      <MessageList
        key={conversationId}
        conversationId={conversationId}
        side={side}
        myRole={conversation.myRole}
        counterpart={conversation.counterpart}
        items={chat.items}
        hasMore={chat.hasMore}
        loadingOlder={chat.loadingOlder}
        unreadCount={conversation.unreadCount}
        onLoadOlder={chat.loadOlder}
        onBottomVisible={chat.markSeen}
        onReact={chat.react}
        onRetry={chat.retry}
        onDiscard={chat.discard}
      />
      <Composer counterpartName={conversation.counterpart.name} onSend={chat.send} />
    </div>
  );
}
