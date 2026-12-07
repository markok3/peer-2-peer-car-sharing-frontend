"use client";

import { MessagesSquare } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useInbox } from "../hooks/useInbox";
import type { MessagingSide } from "../models/messagingSide";
import { ConversationListItem } from "./ConversationListItem";
import { ConversationListSkeleton } from "./MessagingSkeletons";

type ConversationListProps = { side: MessagingSide; selectedId: string | null };

/** The inbox: my conversations, newest activity first. */
export function ConversationList({ side, selectedId }: ConversationListProps) {
  const inbox = useInbox();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b px-4">
        <h1 className="text-h4">Messages</h1>
      </div>
      {inbox.errorMessage ? (
        <div className="p-4">
          <Alert variant="error">
            <AlertDescription className="flex flex-col items-start gap-2">
              <span>{inbox.errorMessage}</span>
              <Button variant="outline" size="sm" onClick={inbox.retry}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      ) : inbox.loading && inbox.conversations.length === 0 ? (
        <ConversationListSkeleton />
      ) : inbox.conversations.length === 0 ? (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessagesSquare />
            </EmptyMedia>
            <EmptyTitle>No messages yet</EmptyTitle>
            <EmptyDescription>
              {side === "renter"
                ? "When you book a car, a chat with its host opens here."
                : "When a renter books one of your cars, a chat with them opens here."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:!block">
          {/* The ScrollArea class above undoes Radix's table layout of the viewport, which stops previews from truncating. */}
          <nav aria-label="Conversations" className="flex flex-col gap-0.5 p-2">
            {inbox.conversations.map((conversation) => (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                side={side}
                selected={conversation.id === selectedId}
              />
            ))}
          </nav>
        </ScrollArea>
      )}
    </div>
  );
}
