import { LifeBuoy } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type SupportAvatarProps = { size?: "sm" | "lg"; className?: string };

/** Support's avatar in Messages: a lifebuoy where a chat shows the other person's photo. */
export function SupportAvatar({ size = "lg", className }: SupportAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className="bg-primary-soft text-primary-soft-foreground">
        <LifeBuoy className={size === "sm" ? "size-3.5" : "size-5"} aria-hidden="true" />
      </AvatarFallback>
    </Avatar>
  );
}
