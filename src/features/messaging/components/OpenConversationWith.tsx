"use client";

import { MessageCircleOff } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useOpenConversationWith } from "../hooks/useOpenConversationWith";
import type { MessagingSide } from "../models/messagingSide";
import { ChatSkeleton } from "./MessagingSkeletons";

type OpenConversationWithProps = { side: MessagingSide; counterpartId: string };

/** `/inbox?with=<id>`: opens my conversation with that host or renter. */
export function OpenConversationWith({ side, counterpartId }: OpenConversationWithProps) {
  const { missing } = useOpenConversationWith(side, counterpartId);
  return missing ? (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MessageCircleOff />
        </EmptyMedia>
        <EmptyTitle>No conversation yet</EmptyTitle>
        <EmptyDescription>A chat opens as soon as a booking is made. Try again in a moment.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ) : (
    <ChatSkeleton />
  );
}
