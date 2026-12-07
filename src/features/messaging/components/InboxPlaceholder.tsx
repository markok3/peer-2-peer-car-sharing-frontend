import { MessageCircleMore } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/** The right side of the inbox before a conversation is picked (desktop). */
export function InboxPlaceholder() {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MessageCircleMore />
        </EmptyMedia>
        <EmptyTitle>Pick a conversation</EmptyTitle>
        <EmptyDescription>Your chats about trips show up on the left.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
