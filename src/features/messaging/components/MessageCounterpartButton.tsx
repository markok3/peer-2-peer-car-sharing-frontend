import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { inboxPath, type MessagingSide } from "../models/messagingSide";

type MessageCounterpartButtonProps = {
  side: MessagingSide;
  /** The host's id (on the renter's trip page) or the renter's (on the host's). */
  counterpartId: string;
  className?: string;
};

/** "Message host" / "Message renter" on a trip page: opens our conversation. */
export function MessageCounterpartButton({ side, counterpartId, className }: MessageCounterpartButtonProps) {
  return (
    <Button asChild variant="outline" className={cn(className)}>
      <Link href={`${inboxPath(side)}?with=${encodeURIComponent(counterpartId)}`}>
        <MessageCircle /> {side === "renter" ? "Message host" : "Message renter"}
      </Link>
    </Button>
  );
}
