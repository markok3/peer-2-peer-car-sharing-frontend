import Link from "next/link";
import type { ReactNode } from "react";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Booking } from "../models/Booking";
import { formatTripDate } from "../models/tripDates";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { CarThumbnail } from "./CarThumbnail";

type TripCardProps = {
  trip: Booking;
  href: string;
  /** Extra line under the dates (a request's deadline, the renter's name). */
  detail?: ReactNode;
  /** The other side of the trip with their photo or initials ("Hosted by Ana", "Renter: Marko"). */
  person?: { label: string; name: string; photoUrl: string | null };
  /** Shown under the card's link (request actions). */
  children?: ReactNode;
};

/** One trip in a list: thumbnail, car, city, dates, total and status; the card opens the trip. */
export function TripCard({ trip, href, detail, person, children }: TripCardProps) {
  const name = trip.carName ?? "Car";
  return (
    <Card className="gap-4 p-4">
      <Link href={href} className="flex gap-4 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
        <CarThumbnail url={trip.thumbnailUrl} alt={name} className="w-24 self-start sm:w-32" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="truncate font-semibold">{name}</span>
            <BookingStatusBadge status={trip.status} />
          </div>
          <span className="text-body-sm text-muted-foreground">
            {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)}
            {trip.city ? ` · ${trip.city}` : ""}
          </span>
          {person && (
            <span className="flex min-w-0 items-center gap-2 text-body-sm text-muted-foreground">
              <PersonAvatar name={person.name} photoUrl={person.photoUrl} size="sm" />
              <span className="truncate">
                {person.label} {person.name}
              </span>
            </span>
          )}
          {detail && <span className="text-body-sm text-muted-foreground">{detail}</span>}
          <span className="text-body-sm font-medium tabular-nums">
            {formatPrice(trip.totalPriceAmount, trip.totalPriceCurrency)}
          </span>
        </div>
      </Link>
      {children}
    </Card>
  );
}
