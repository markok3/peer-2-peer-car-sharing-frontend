import { cn } from "@/lib/utils";
import type { CaseMessage } from "../models/CaseMessage";
import { formatCaseTime } from "../models/caseTime";

/**
 * A message in a request's thread: mine on the right in the brand colour, support's on the left with the agent's
 * first name, system lines ("Solved", "Reopened") as a small centred note.
 */
export function CaseMessageBubble({ message }: { message: CaseMessage }) {
  if (message.author === "SYSTEM") {
    return (
      <p className="my-2 self-center rounded-full bg-muted px-3 py-1 text-center text-caption text-muted-foreground">
        {message.text} · <time dateTime={message.writtenAt}>{formatCaseTime(message.writtenAt)}</time>
      </p>
    );
  }
  const mine = message.author === "REQUESTER";
  return (
    <div className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
      {!mine && (
        <span className="px-1 text-caption font-medium text-muted-foreground">
          {message.authorName ?? "Support"} · Support team
        </span>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2 text-body-sm whitespace-pre-wrap wrap-anywhere shadow-xs sm:max-w-[70%]",
          mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted text-foreground",
        )}
      >
        {message.text}
      </div>
      <time dateTime={message.writtenAt} className="px-1 text-caption text-muted-foreground">
        {formatCaseTime(message.writtenAt)}
      </time>
    </div>
  );
}
