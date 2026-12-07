import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { cn } from "@/lib/utils";
import type { Message } from "../models/Message";
import type { ParticipantRole } from "../models/ParticipantRole";
import { formatMessageTime } from "../models/messageTime";
import { MessagePhotos } from "./MessagePhotos";
import { MessageReactions } from "./MessageReactions";
import { ReactionPicker } from "./ReactionPicker";
import { ReadReceipt } from "./ReadReceipt";

type MessageBubbleProps = {
  message: Message;
  mine: boolean;
  read: boolean;
  /** Follows a message from the same sender: less space above. */
  continued: boolean;
  /** Show the time and ticks (hidden inside a burst of messages sent in the same minute). */
  showMeta: boolean;
  myRole: ParticipantRole;
  /** Their messages only: whose photo (or initials) to show beside the first message of a burst. */
  sender?: { name: string; photoUrl: string | null };
  /** The sender's name, for the photos' alt text. */
  senderName: string;
  onReact: (emoji: string) => void;
};

/**
 * A participant's message: its photos, then the text in a bubble (mine on the right in the brand colour, theirs on
 * the left in muted grey). Time and (mine) read ticks under it, reactions below, the reaction picker beside it on
 * hover (always visible on touch screens). Their first message of a burst has their photo (or initials) beside it.
 */
export function MessageBubble({
  message,
  mine,
  read,
  continued,
  showMeta,
  myRole,
  sender,
  senderName,
  onReact,
}: MessageBubbleProps) {
  const myReaction = message.reactions.find((reaction) => reaction.role === myRole)?.emoji ?? null;
  return (
    <div className={cn("group flex gap-2", mine ? "justify-end" : "justify-start", continued ? "mt-1" : "mt-4")}>
      {sender &&
        (continued ? (
          <span className="size-6 shrink-0" aria-hidden="true" />
        ) : (
          <PersonAvatar name={sender.name} photoUrl={sender.photoUrl} size="sm" className="mt-0.5" />
        ))}
      <div className={cn("flex min-w-0 flex-1 flex-col", mine ? "items-end" : "items-start")}>
        <div className={cn("flex max-w-[85%] min-w-0 items-center gap-1 sm:max-w-[70%]", mine && "flex-row-reverse")}>
          <div className={cn("flex max-w-full min-w-0 flex-col gap-1", mine ? "items-end" : "items-start")}>
            {message.photos.length > 0 && (
              <MessagePhotos photos={message.photos} senderName={senderName} mine={mine} />
            )}
            {message.text.length > 0 && (
              <div
                className={cn(
                  "max-w-full min-w-0 rounded-2xl px-3.5 py-2 text-body-sm whitespace-pre-wrap wrap-anywhere shadow-xs",
                  mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted text-foreground",
                )}
              >
                {message.text}
              </div>
            )}
          </div>
          <ReactionPicker
            current={myReaction}
            onPick={onReact}
            className="opacity-100 transition-opacity focus-visible:opacity-100 data-[state=open]:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          />
        </div>
        <MessageReactions reactions={message.reactions} myRole={myRole} onToggle={onReact} className="mt-1" />
        {showMeta && (
          <div className="mt-0.5 flex items-center gap-1 px-1 text-caption text-muted-foreground">
            <time dateTime={message.sentAt}>{formatMessageTime(message.sentAt)}</time>
            {mine && <ReadReceipt read={read} />}
          </div>
        )}
      </div>
    </div>
  );
}
