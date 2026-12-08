import { cn } from "@/lib/utils";
import type { CaseMessage } from "../models/CaseMessage";
import { formatCaseMessageTime } from "../models/caseTime";
import { CasePhotos } from "./CasePhotos";
import { SupportAvatar } from "./SupportAvatar";

type CaseMessageBubbleProps = {
  message: CaseMessage;
  /** Follows a message from the same author: less space above, no avatar or name. */
  continued: boolean;
  /** Show the time (hidden inside a burst written in the same minute). */
  showMeta: boolean;
};

/**
 * A message in a request's thread, drawn like a trip chat message: mine on the right in the brand colour, support's on
 * the left in muted grey with the support avatar and the agent's first name beside the first message of a burst.
 * Photos above the text, as in a trip chat.
 */
export function CaseMessageBubble({ message, continued, showMeta }: CaseMessageBubbleProps) {
  const mine = message.author === "REQUESTER";
  return (
    <div className={cn("flex gap-2", mine ? "justify-end" : "justify-start", continued ? "mt-1" : "mt-4")}>
      {!mine &&
        (continued ? (
          <span className="size-6 shrink-0" aria-hidden="true" />
        ) : (
          <SupportAvatar size="sm" className="mt-0.5" />
        ))}
      <div className={cn("flex min-w-0 flex-1 flex-col", mine ? "items-end" : "items-start")}>
        {!mine && !continued && (
          <span className="mb-1 px-1 text-caption text-muted-foreground">
            {message.authorName ? `${message.authorName} · Support` : "Support"}
          </span>
        )}
        <div
          className={cn("flex max-w-[85%] min-w-0 flex-col gap-1 sm:max-w-[70%]", mine ? "items-end" : "items-start")}
        >
          {message.photos.length > 0 && (
            <CasePhotos
              photos={message.photos}
              senderName={mine ? "you" : (message.authorName ?? "Support")}
              mine={mine}
            />
          )}
          {message.text && (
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
        {showMeta && (
          <time dateTime={message.writtenAt} className="mt-0.5 px-1 text-caption text-muted-foreground">
            {formatCaseMessageTime(message.writtenAt)}
          </time>
        )}
      </div>
    </div>
  );
}
