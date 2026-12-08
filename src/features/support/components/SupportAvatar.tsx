import { LifeBuoy } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

/** Support's avatar in Messages: a lifebuoy where a chat shows the other person's photo. */
export function SupportAvatar() {
  return (
    <Avatar size="lg">
      <AvatarFallback className="bg-primary-soft text-primary-soft-foreground">
        <LifeBuoy className="size-5" aria-hidden="true" />
      </AvatarFallback>
    </Avatar>
  );
}
