import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { AvatarBadge } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type ParticipantAvatarProps = {
  name: string;
  /** Their profile photo's thumbnail; initials when null. */
  photoUrl: string | null;
  online: boolean;
  size?: "default" | "lg";
  className?: string;
};

/** The other side's profile photo (or initials), with a green dot while they are online. */
export function ParticipantAvatar({ name, photoUrl, online, size = "lg", className }: ParticipantAvatarProps) {
  return (
    <PersonAvatar name={name} photoUrl={photoUrl} size={size} className={cn("overflow-visible", className)}
      fallbackClassName="overflow-hidden">
      {online && <AvatarBadge className="bg-success" aria-label="Online" />}
    </PersonAvatar>
  );
}
