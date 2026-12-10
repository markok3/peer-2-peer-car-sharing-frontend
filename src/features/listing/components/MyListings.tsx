"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, Car, CircleAlert, Gauge, LifeBuoy, Pause, Play, Plus, ShieldAlert, ShieldCheck, Truck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useMyListings } from "../hooks/useMyListings";
import { listingRemovalReasonLabels } from "../models/ListingEnums";
import { listingTitle } from "../models/listingTitle";
import { DelistCarDialog } from "./DelistCarDialog";
import { ListingStatusBadge } from "./ListingStatusBadge";
import { MyListingsSkeleton } from "./MyListingsSkeleton";

/**
 * "My cars": every listing of the host with its status; resume a setup, pause, delist a listed car or list it again.
 * `delistWarning` is a slot for the page: what delisting a car does to its trips (the booking feature's counts).
 */
export function MyListings({ delistWarning }: { delistWarning?: (listingId: string) => ReactNode } = {}) {
  const { listings, busy, error, pause, resume, relist } = useMyListings();

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-h2">My cars</h1>
      <Button asChild>
        <Link href="/host/vehicles/new">
          <Plus />
          List a car
        </Link>
      </Button>
    </div>
  );

  if (listings === null) {
    return (
      <>
        {header}
        {error ? (
          <Alert variant="error">
            <CircleAlert />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        ) : (
          <MyListingsSkeleton />
        )}
      </>
    );
  }

  if (listings.length === 0) {
    return (
      <>
        {header}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Car />
            </EmptyMedia>
            <EmptyTitle>No cars yet</EmptyTitle>
            <EmptyDescription>List your first car in a few minutes. You can stop any time and continue later.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/host/vehicles/new">List a car</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </>
    );
  }

  return (
    <>
      {header}
      {error && (
        <Alert variant="error">
          <CircleAlert />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {listings.map((listing) => {
          const cover = listing.photos.find((photo) => photo.processed)?.mediumUrl;
          return (
            <li key={listing.id}>
              <Card className="h-full overflow-hidden pt-0">
                <div className="aspect-[4/3] bg-muted">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- permanent Media URLs
                    <img src={cover} alt={listingTitle(listing)} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <Car className="size-10" />
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle>{listingTitle(listing)}</CardTitle>
                  <CardDescription>
                    {listing.location?.city ?? "No location yet"}
                    {listing.dailyPrice && ` · ${listing.dailyPrice.amount} ${listing.dailyPrice.currency} / day`}
                  </CardDescription>
                  <CardAction>
                    <ListingStatusBadge status={listing.status} />
                  </CardAction>
                </CardHeader>
                {listing.status === "REMOVED" && listing.removal && (
                  <div className="px-6">
                    <Alert variant="error">
                      <AlertTitle>{listingRemovalReasonLabels[listing.removal.reason]}</AlertTitle>
                      <AlertDescription>
                        <p className="line-clamp-4 whitespace-pre-wrap">{listing.removal.statement}</p>
                        <p>Renters can&apos;t find or book it. If you think we got it wrong, ask us to look again.</p>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
                <CardFooter className="mt-auto flex-wrap gap-2">
                  {listing.status === "IN_PROGRESS" && (
                    <Button asChild variant="default">
                      <Link href={`/host/vehicles/${listing.id}/setup`}>Continue setup</Link>
                    </Button>
                  )}
                  {(listing.status === "ACTIVE" || listing.status === "PAUSED") && (
                    <Button asChild variant="outline">
                      <Link href={`/host/calendar?car=${listing.id}`}>
                        <CalendarDays />
                        Calendar
                      </Link>
                    </Button>
                  )}
                  {listing.status !== "IN_PROGRESS" && listing.status !== "DELISTED" && listing.status !== "REMOVED" && (
                    <Button asChild variant="outline">
                      <Link href={`/host/vehicles/${listing.id}/delivery`}>
                        <Truck />
                        Delivery
                      </Link>
                    </Button>
                  )}
                  {listing.status !== "IN_PROGRESS" && listing.status !== "DELISTED" && listing.status !== "REMOVED" && (
                    <Button asChild variant="outline">
                      <Link href={`/host/vehicles/${listing.id}/deposit`}>
                        <ShieldCheck />
                        Deposit
                      </Link>
                    </Button>
                  )}
                  {listing.status !== "IN_PROGRESS" && listing.status !== "DELISTED" && listing.status !== "REMOVED" && (
                    <Button asChild variant="outline">
                      <Link href={`/host/vehicles/${listing.id}/mileage`}>
                        <Gauge />
                        Kilometres
                      </Link>
                    </Button>
                  )}
                  {listing.status !== "IN_PROGRESS" && (
                    <Button asChild variant="outline">
                      <Link href={`/host/vehicles/${listing.id}/damage`}>
                        <ShieldAlert />
                        Damage
                      </Link>
                    </Button>
                  )}
                  {listing.status === "ACTIVE" && (
                    <Button variant="outline" disabled={busy} onClick={() => pause(listing.id).catch(() => undefined)}>
                      <Pause />
                      Pause
                    </Button>
                  )}
                  {listing.status === "PAUSED" && (
                    <Button disabled={busy} onClick={() => resume(listing.id).catch(() => undefined)}>
                      <Play />
                      Resume listing
                    </Button>
                  )}
                  {listing.status === "DELISTED" && (
                    <Button disabled={busy} onClick={() => relist(listing.id).catch(() => undefined)}>
                      <Play />
                      List again
                    </Button>
                  )}
                  {listing.status === "REMOVED" && (
                    <Button asChild>
                      <Link href={`/host/support/new?listingId=${listing.id}`}>
                        <LifeBuoy />
                        Ask us to look again
                      </Link>
                    </Button>
                  )}
                  {listing.status === "SUBMITTED" && (
                    <p className="text-sm text-muted-foreground">Goes live once your host account is activated.</p>
                  )}
                  {listing.status !== "IN_PROGRESS" && listing.status !== "DELISTED" && listing.status !== "REMOVED" && (
                    <Button asChild variant="ghost">
                      <Link href={`/host/vehicles/${listing.id}/setup`}>Edit</Link>
                    </Button>
                  )}
                  {(listing.status === "ACTIVE" || listing.status === "PAUSED") && (
                    <DelistCarDialog
                      listingId={listing.id}
                      carName={listingTitle(listing)}
                      warning={delistWarning?.(listing.id)}
                    />
                  )}
                </CardFooter>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
