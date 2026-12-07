import { Ban, CalendarCheck, Car, CircleCheck, CircleX, Clock, Hourglass, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BookingStatus } from "../models/Booking";
import { bookingStatusLabels } from "../models/bookingStatus";

const looks: Record<BookingStatus, { variant: React.ComponentProps<typeof Badge>["variant"]; icon: LucideIcon }> = {
  REQUESTED: { variant: "warning-soft", icon: Hourglass },
  CONFIRMED: { variant: "info-soft", icon: CalendarCheck },
  IN_PROGRESS: { variant: "primary-soft", icon: Car },
  COMPLETED: { variant: "success-soft", icon: CircleCheck },
  EXPIRED: { variant: "neutral-soft", icon: Clock },
  DECLINED: { variant: "destructive-soft", icon: CircleX },
  CANCELLED: { variant: "neutral-soft", icon: Ban },
};

/** A trip's status as a word and an icon, in the design system's status colours. */
export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { variant, icon: Icon } = looks[status];
  return (
    <Badge variant={variant}>
      <Icon /> {bookingStatusLabels[status]}
    </Badge>
  );
}
