"use client";

import { Star } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCarReviews } from "../hooks/useCarReviews";
import { ratingLabel } from "../models/ratingLabel";
import { CategoryAverages } from "./CategoryAverages";
import { ReviewQuote } from "./ReviewQuote";

/**
 * The car page's "Ratings and reviews": the car's rating ("New" below 3 reviews, like Airbnb), its category averages,
 * the host's rating over all their cars, and renters' reviews with the host's replies, newest first.
 */
export function CarReviewsSection({ listingId }: { listingId: string }) {
  const view = useCarReviews(listingId);

  return (
    <section className="flex flex-col gap-4" id="reviews">
      <Separator />
      <h2 className="flex items-center gap-2 text-h4">
        <Star className="size-5 fill-primary text-primary" /> {view.data ? ratingLabel(view.data.car) : "Reviews"}
      </h2>
      {view.loading ? (
        <CarReviewsSkeleton />
      ) : view.error && !view.data ? (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>Reviews couldn&apos;t be loaded.</span>
            <Button variant="outline" size="sm" onClick={view.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : view.data && view.data.reviews.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">
          No reviews yet. Renters review the car and its host after their trip.
        </p>
      ) : (
        view.data && (
          <>
            <CategoryAverages categories={view.data.car.categories} />
            {view.data.host && (
              <p className="text-body-sm text-muted-foreground">
                Host rating over all their cars: {ratingLabel(view.data.host)}
              </p>
            )}
            <ul className="grid gap-8 sm:grid-cols-2">
              {view.data.reviews.map((review) => (
                <li key={review.bookingId}>
                  <ReviewQuote
                    authorName={review.authorName}
                    rating={review.rating}
                    comment={review.comment}
                    tripEndedOn={review.tripEndedOn}
                    reply={review.reply}
                  />
                </li>
              ))}
            </ul>
            {view.data.hasMore && (
              <Button variant="outline" className="w-fit" disabled={view.loadingMore} onClick={view.loadMore}>
                {view.loadingMore && <Spinner />} Show more reviews
              </Button>
            )}
          </>
        )
      )}
    </section>
  );
}

export function CarReviewsSkeleton() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {[0, 1].map((item) => (
        <div key={item} className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
    </div>
  );
}
