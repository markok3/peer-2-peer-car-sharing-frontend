import Link from "next/link";
import { ArrowLeft, CarFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Conversation } from "../models/Conversation";
import { formatPresence, formatTripDays } from "../models/messageTime";
import { inboxPath, type MessagingSide } from "../models/messagingSide";
import type { ConnectionState } from "../models/RealtimeEvent";
import { ParticipantAvatar } from "./ParticipantAvatar";

type ChatHeaderProps = {
  conversation: Conversation;
  side: MessagingSide;
  connection: ConnectionState;
};

/** Who I'm talking to, whether they're online, and our latest trip (linked). Back to the inbox on phones. */
export function ChatHeader({ conversation, side, connection }: ChatHeaderProps) {
  const { counterpart, latestTrip } = conversation;
  const days = latestTrip ? formatTripDays(latestTrip.startDate, latestTrip.endDate) : null;
  const tripHref = latestTrip
    ? side === "renter"
      ? `/trips/${latestTrip.bookingId}`
      : `/host/trips/${latestTrip.bookingId}`
    : null;
  return (
    <div className="flex h-16 shrink-0 items-center gap-3 border-b px-3 sm:px-4">
      <Button asChild variant="ghost" size="icon-sm" className="md:hidden" aria-label="All messages">
        <Link href={inboxPath(side)}>
          <ArrowLeft />
        </Link>
      </Button>
      <ParticipantAvatar name={counterpart.name} photoUrl={counterpart.photoUrl} online={counterpart.online} />
      <div className="flex min-w-0 flex-col">
        <h2 className="truncate text-body font-semibold">{counterpart.name}</h2>
        <p className={cn("truncate text-caption", counterpart.online ? "text-success" : "text-muted-foreground")}>
          {connection === "reconnecting" ? "Reconnecting…" : formatPresence(counterpart.online, counterpart.lastSeenAt)}
        </p>
      </div>
      {latestTrip && tripHref && (
        <Button asChild variant="outline" size="sm" className="ml-auto hidden max-w-[45%] sm:inline-flex">
          <Link href={tripHref}>
            <CarFront />
            <span className="truncate">
              {latestTrip.carName ?? "Trip"}
              {days ? ` · ${days}` : ""}
            </span>
          </Link>
        </Button>
      )}
    </div>
  );
}
