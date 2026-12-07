import Link from "next/link";
import { CalendarCheck, CalendarClock, CalendarX, Car, Flag, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Message } from "../models/Message";
import { formatMessageTime } from "../models/messageTime";
import type { MessagingSide } from "../models/messagingSide";

const ICONS: Record<string, typeof Info> = {
  BOOKING_CONFIRMED: CalendarCheck,
  BOOKING_DECLINED: CalendarX,
  BOOKING_REQUEST_EXPIRED: CalendarX,
  BOOKING_CANCELLED: CalendarX,
  TRIP_STARTED: Car,
  TRIP_COMPLETED: Flag,
  EARLY_RETURN_REQUESTED: CalendarClock,
  EARLY_RETURN_ACCEPTED: CalendarCheck,
  EARLY_RETURN_DECLINED: CalendarX,
  EARLY_RETURN_WITHDRAWN: CalendarX,
  EARLY_RETURN_COMPLETED: Flag,
  EARLY_RETURN_MISSED: CalendarX,
};

/** A system notice about one of our bookings, centred between the messages, with a link to the trip. */
export function NoticeMessage({ message, side }: { message: Message; side: MessagingSide }) {
  const Icon = ICONS[message.noticeKind ?? ""] ?? Info;
  const tripHref = message.bookingId
    ? side === "renter"
      ? `/trips/${message.bookingId}`
      : `/host/trips/${message.bookingId}`
    : null;
  return (
    <div className="mx-auto mt-4 flex w-full max-w-md items-start gap-3 rounded-xl border bg-card px-4 py-3 text-card-foreground shadow-xs">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <Icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-body-sm wrap-anywhere">{message.text}</p>
        <div className="flex items-center gap-2">
          <time dateTime={message.sentAt} className="text-caption text-muted-foreground">
            {formatMessageTime(message.sentAt)}
          </time>
          {tripHref && (
            <Button asChild variant="link" size="xs" className="h-auto px-0">
              <Link href={tripHref}>View trip</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
