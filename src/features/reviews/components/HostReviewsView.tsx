"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useHostReviews } from "../hooks/useHostReviews";
import { ratingLabel } from "../models/ratingLabel";
import { CarReviewsSkeleton } from "./CarReviewsSection";
import { CategoryAverages } from "./CategoryAverages";
import { ReplyDialog } from "./ReplyDialog";
import { ReviewQuote } from "./ReviewQuote";

/**
 * The host portal's Reviews page: the host's rating over all their cars (shown to renters from 3 reviews) and every
 * published review, newest first, each with a link to its trip and a reply button while the host may still reply.
 */
export function HostReviewsView() {
  const view = useHostReviews();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Reviews</h1>
        <p className="text-body text-muted-foreground">
          What renters say about your cars. Review your renters from each trip&apos;s page.
        </p>
      </div>

      {view.loading ? (
        <HostReviewsSkeleton />
      ) : view.error && !view.data ? (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{view.error.message}</span>
            <Button variant="outline" size="sm" onClick={view.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        view.data && (
          <>
            {view.data.reviews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="size-5 fill-primary text-primary" /> {ratingLabel(view.data.rating)}
                  </CardTitle>
                  <CardDescription>
                    {view.data.rating.rating === null
                      ? "Your rating shows to renters once you have 3 reviews."
                      : "Your rating over all your cars, as renters see it."}
                  </CardDescription>
                </CardHeader>
                {view.data.rating.categories.length > 0 && (
                  <CardContent>
                    <CategoryAverages categories={view.data.rating.categories} />
                  </CardContent>
                )}
              </Card>
            )}

            {view.data.reviews.length === 0 ? (
              <Empty className="border border-dashed">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Star />
                  </EmptyMedia>
                  <EmptyTitle>No reviews yet</EmptyTitle>
                  <EmptyDescription>
                    Renters can review a trip for 14 days after it ends. Reviews show here once published, and your
                    rating shows to renters from 3 reviews.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-4">
                {view.data.reviews.map((review) => (
                  <li key={review.bookingId}>
                    <Card>
                      <CardContent className="flex flex-col gap-4">
                        <ReviewQuote
                          authorName={review.authorName}
                          rating={review.rating}
                          comment={review.comment}
                          tripEndedOn={review.tripEndedOn}
                          reply={review.reply}
                          context={review.carName}
                        />
                        <div className="flex flex-wrap gap-2">
                          {review.canReply && (
                            <ReplyDialog bookingId={review.bookingId} renterName={review.authorName} />
                          )}
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/host/trips/${review.bookingId}`}>See the trip</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
            {view.data.hasMore && (
              <Button variant="outline" className="w-fit" disabled={view.loadingMore} onClick={view.loadMore}>
                {view.loadingMore && <Spinner />} Show more reviews
              </Button>
            )}
          </>
        )
      )}
    </div>
  );
}

export function HostReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
      </Card>
      <CarReviewsSkeleton />
    </div>
  );
}
