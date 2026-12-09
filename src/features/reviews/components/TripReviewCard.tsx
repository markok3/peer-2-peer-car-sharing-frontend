"use client";

import { Clock, Pencil, Star } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoment } from "@/lib/format";
import { useTripReview } from "../hooks/useTripReview";
import type { CarReviewDetails } from "../models/CarReviewDetails";
import type { RenterReviewDetails } from "../models/RenterReviewDetails";
import type { TripReview } from "../models/TripReview";
import { carCategories, renterCategories } from "../models/reviewCategories";
import { CarReviewForm } from "./CarReviewForm";
import { RenterReviewForm } from "./RenterReviewForm";
import { ReplyDialog } from "./ReplyDialog";
import { ReviewDetails } from "./ReviewDetails";

type TripReviewCardProps = {
  bookingId: string;
  side: "renter" | "host";
  /** The trip's booking status: reviews exist only for a completed trip. */
  tripStatus: string | undefined;
  /** The trip's return day (yyyy-MM-dd): a trip that just ended gets its reviews a moment later. */
  tripEndDate?: string;
};

/**
 * The trip page's "Reviews": once the trip has ended, each side reviews the other. Double-blind, like Turo and Airbnb:
 * neither side reads the other's review until both have written theirs or the 14-day period ends; until then each
 * may change their own. Afterwards both show here, and the host may reply once under the renter's review.
 */
export function TripReviewCard({ bookingId, side, tripStatus, tripEndDate }: TripReviewCardProps) {
  const view = useTripReview(bookingId, tripStatus, tripEndDate);
  if (!view.shown) return null;

  if (!view.review) {
    return view.error ? (
      <Alert variant="error">
        <AlertDescription className="flex flex-col items-start gap-2">
          <span>The reviews of this trip couldn&apos;t be loaded.</span>
          <Button variant="outline" size="sm" onClick={view.retry}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    ) : (
      <TripReviewSkeleton />
    );
  }

  const review = view.review;
  const mine = side === "renter" ? review.carReview : review.renterReview;
  const showForm = review.canWrite && (!mine || view.editing);

  return (
    <Card id="reviews">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="size-5" /> Reviews
        </CardTitle>
        <CardDescription>{describe(review, side, Boolean(mine))}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {review.status === "OPEN" && review.counterpartHasWritten && !mine && (
          <Alert variant="primary">
            <AlertDescription>
              {review.counterpartName} has reviewed this trip. Write yours to read theirs.
            </AlertDescription>
          </Alert>
        )}

        {showForm ? (
          side === "renter" ? (
            <CarReviewForm
              bookingId={bookingId}
              hostName={review.counterpartName}
              saved={review.carReview}
              onDone={view.stopEditing}
              onCancel={mine ? view.stopEditing : undefined}
            />
          ) : (
            <RenterReviewForm
              bookingId={bookingId}
              renterName={review.counterpartName}
              saved={review.renterReview}
              onDone={view.stopEditing}
              onCancel={mine ? view.stopEditing : undefined}
            />
          )
        ) : (
          mine && (
            <div className="flex flex-col gap-3">
              {side === "renter" ? (
                <CarReviewView review={review.carReview!} title="Your review" />
              ) : (
                <RenterReviewView review={review.renterReview!} title="Your review" />
              )}
              {review.canWrite && (
                <Button variant="outline" size="sm" className="w-fit" onClick={view.startEditing}>
                  <Pencil /> Edit review
                </Button>
              )}
            </div>
          )
        )}

        {review.status === "OPEN" && mine && !view.editing && (
          <p className="flex items-start gap-2 text-body-sm text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0" />
            {review.counterpartHasWritten
              ? "Both reviews are in. They're being published."
              : `Your review is published when ${review.counterpartName} has written theirs, or on ${formatMoment(review.closesAt)} at the latest. You can change it until then.`}
          </p>
        )}

        {review.status === "PUBLISHED" && (
          <>
            <Separator />
            <TheirReview review={review} side={side} />
          </>
        )}
      </CardContent>
    </Card>
  );
}

function describe(review: TripReview, side: "renter" | "host", written: boolean) {
  if (review.status === "CLOSED") return "The review period for this trip ended without reviews.";
  if (review.status === "PUBLISHED") return "The reviews of this trip are published and final.";
  if (written) return "Thanks for your review. Reviews stay hidden until both of you have written yours.";
  const whom = side === "renter" ? `the car and ${review.counterpartName}` : review.counterpartName;
  return `How did it go? Review ${whom} by ${formatMoment(review.closesAt)}. Reviews stay hidden until both of you have written yours.`;
}

/** The other side's review once published, or a note that they didn't write one. */
function TheirReview({ review, side }: { review: TripReview; side: "renter" | "host" }) {
  if (side === "renter") {
    return review.renterReview ? (
      <RenterReviewView review={review.renterReview} title={`${review.counterpartName}'s review of you`} />
    ) : (
      <p className="text-body-sm text-muted-foreground">{review.counterpartName} didn&apos;t write a review.</p>
    );
  }
  if (!review.carReview) {
    return <p className="text-body-sm text-muted-foreground">{review.counterpartName} didn&apos;t write a review.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      <CarReviewView review={review.carReview} title={`${review.counterpartName}'s review`} />
      {review.canReply && <ReplyDialog bookingId={review.bookingId} renterName={review.counterpartName} className="w-fit" />}
    </div>
  );
}

function CarReviewView({ review, title }: { review: CarReviewDetails; title: string }) {
  return (
    <ReviewDetails
      title={title}
      rating={review.rating}
      categories={carCategories.map((category) => ({ label: category.label, value: review[category.name] }))}
      comment={review.comment}
      writtenAt={review.writtenAt}
      removed={review.removed}
      reply={review.reply}
    />
  );
}

function RenterReviewView({ review, title }: { review: RenterReviewDetails; title: string }) {
  return (
    <ReviewDetails
      title={title}
      rating={review.rating}
      categories={renterCategories.map((category) => ({ label: category.label, value: review[category.name] }))}
      comment={review.comment}
      writtenAt={review.writtenAt}
      removed={review.removed}
    />
  );
}

/** Shaped like the card: title, description and a few rows of stars. */
export function TripReviewSkeleton() {
  return (
    <Card>
      <CardHeader className="gap-2">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-4 w-full max-w-md" />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-12 w-full" />
          ))}
        </div>
        <Skeleton className="h-24 w-full" />
      </CardContent>
    </Card>
  );
}
