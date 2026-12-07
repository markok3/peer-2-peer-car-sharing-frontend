"use client";

import { UserRoundCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRenterReviews } from "../hooks/useRenterReviews";
import { CategoryAverages } from "./CategoryAverages";
import { ReviewQuote } from "./ReviewQuote";
import { StarRating } from "./StarRating";

/**
 * The host's trip page: what other hosts said about this renter, so the host can decide on a request (Airbnb shows a
 * guest's ratings to the hosts they ask). Only the booking's host can load it.
 */
export function RenterReviewsCard({ bookingId, renterName }: { bookingId: string; renterName: string }) {
  const { reviews, loading, error } = useRenterReviews(bookingId);
  if (error) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserRoundCheck className="size-5" /> What hosts say about {renterName}
        </CardTitle>
        {reviews && (
          <CardDescription className="flex items-center gap-2">
            {reviews.reviewCount === 0 ? (
              `${renterName} has no reviews from hosts yet.`
            ) : (
              <>
                <StarRating value={reviews.rating ?? 0} />
                {reviews.rating?.toFixed(1)} · {reviews.reviewCount === 1 ? "1 review" : `${reviews.reviewCount} reviews`}
              </>
            )}
          </CardDescription>
        )}
      </CardHeader>
      {loading ? (
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      ) : (
        reviews &&
        reviews.reviewCount > 0 && (
          <CardContent className="flex flex-col gap-6">
            <CategoryAverages categories={reviews.categories} />
            <ul className="flex flex-col gap-6">
              {reviews.reviews.slice(0, 5).map((review) => (
                <li key={review.bookingId}>
                  <ReviewQuote
                    authorName={review.authorName}
                    rating={review.rating}
                    comment={review.comment}
                    tripEndedOn={review.tripEndedOn}
                  />
                </li>
              ))}
            </ul>
          </CardContent>
        )
      )}
    </Card>
  );
}
