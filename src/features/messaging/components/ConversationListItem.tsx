import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Conversation } from "../models/Conversation";
import { formatInboxTime } from "../models/messageTime";
import { conversationPath, type MessagingSide } from "../models/messagingSide";
import { ParticipantAvatar } from "./ParticipantAvatar";

type ConversationListItemProps = {
  conversation: Conversation;
  side: MessagingSide;
  selected: boolean;
};

/** One row of the inbox: who, which car, the last message, when, and how many I haven't read. */
export function ConversationListItem({ conversation, side, selected }: ConversationListItemProps) {
  const { counterpart, latestTrip, unreadCount } = conversation;
  const mine = conversation.lastMessageSender === conversation.myRole;
  const unread = unreadCount > 0;
  return (
    <Link
      href={conversationPath(side, conversation.id)}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected && "bg-primary-soft hover:bg-primary-soft",
      )}
    >
      <ParticipantAvatar name={counterpart.name} photoUrl={counterpart.photoUrl} online={counterpart.online} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <span className={cn("truncate text-body-sm", unread ? "font-semibold" : "font-medium")}>
            {counterpart.name}
          </span>
          <span className="ml-auto shrink-0 text-caption text-muted-foreground">
            {formatInboxTime(conversation.lastActivityAt)}
          </span>
        </div>
        {latestTrip?.carName && <span className="truncate text-caption text-muted-foreground">{latestTrip.carName}</span>}
        <div className="flex items-center gap-2">
          <span
            className={cn("truncate text-body-sm", unread ? "font-medium text-foreground" : "text-muted-foreground")}
          >
            {mine && "You: "}
            {conversation.lastMessagePreview ?? "No messages yet"}
          </span>
          {unread && (
            <Badge className="ml-auto h-5 min-w-5 shrink-0 rounded-full px-1.5 tabular-nums" aria-label={`${unreadCount} unread`}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
