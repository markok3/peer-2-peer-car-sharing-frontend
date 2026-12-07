import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initialsOf } from "../models/messageTime";

type ParticipantAvatarProps = {
  name: string;
  online: boolean;
  size?: "default" | "lg";
  className?: string;
};

/** The other side's initials, with a green dot while they are online. */
export function ParticipantAvatar({ name, online, size = "lg", className }: ParticipantAvatarProps) {
  return (
    <Avatar size={size} className={cn("overflow-visible", className)}>
      <AvatarFallback className="bg-secondary font-medium text-secondary-foreground">{initialsOf(name)}</AvatarFallback>
      {online && <AvatarBadge className="bg-success" aria-label="Online" />}
    </Avatar>
  );
}
