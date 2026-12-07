import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Reaction } from "../models/Message";
import type { ParticipantRole } from "../models/ParticipantRole";

type MessageReactionsProps = {
  reactions: Reaction[];
  myRole: ParticipantRole;
  /** Tapping my reaction takes it back; tapping theirs adds the same one. */
  onToggle: (emoji: string) => void;
  className?: string;
};

/** The reactions under a bubble, grouped by emoji; mine are outlined in the brand colour. */
export function MessageReactions({ reactions, myRole, onToggle, className }: MessageReactionsProps) {
  if (reactions.length === 0) {
    return null;
  }
  const groups = new Map<string, Reaction[]>();
  reactions.forEach((reaction) => groups.set(reaction.emoji, [...(groups.get(reaction.emoji) ?? []), reaction]));
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {[...groups.entries()].map(([emoji, group]) => {
        const mine = group.some((reaction) => reaction.role === myRole);
        return (
          <Button
            key={emoji}
            type="button"
            variant="chip"
            size="xs"
            data-active={mine}
            aria-pressed={mine}
            aria-label={mine ? `Remove your ${emoji}` : `React with ${emoji}`}
            className="h-6 rounded-full px-1.5 text-sm"
            onClick={() => onToggle(emoji)}
          >
            {emoji}
            {group.length > 1 && <span className="text-caption tabular-nums">{group.length}</span>}
          </Button>
        );
      })}
    </div>
  );
}
