import { Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  CategoryAverages,
  ratingLabel,
  StarRating,
  type RatingSummary,
} from "@/features/reviews";

/**
 * The host's rating over every shown review of their cars (all time, not the chosen period) and each category's
 * average. Below 3 reviews the rating isn't shown yet ("New"), like on the car page.
 */
export function RatingsCard({ rating }: { rating: RatingSummary | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ratings</CardTitle>
        <CardDescription>
          What renters said about their trips, all time.
        </CardDescription>
        <CardAction>
          <Button variant="link" size="sm" asChild>
            <Link href="/host/reviews">See reviews</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {!rating || rating.reviewCount === 0 ? (
          <Empty className="border border-dashed p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Star />
              </EmptyMedia>
              <EmptyTitle>No ratings yet</EmptyTitle>
              <EmptyDescription>
                {rating
                  ? "Renters can review a trip for 14 days after it ends."
                  : "We couldn't load your ratings."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-h2 tabular-nums">
                {rating.rating === null ? "New" : rating.rating.toFixed(1)}
              </span>
              <div className="flex flex-col gap-1">
                {rating.rating !== null && <StarRating value={rating.rating} />}
                <span className="text-body-sm text-muted-foreground">
                  {rating.rating === null
                    ? `${ratingLabel(rating)}. Your rating shows from 3 reviews.`
                    : `From ${rating.reviewCount === 1 ? "1 review" : `${rating.reviewCount} reviews`}`}
                </span>
              </div>
            </div>
            <CategoryAverages categories={rating.categories} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
