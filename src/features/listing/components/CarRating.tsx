import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type CarRatingProps = {
  rating: number | null;
  trips: number;
  className?: string;
};

/** "4.97 ★ (142 trips)", or a "New listing" badge for a car without reviews. */
export function CarRating({ rating, trips, className }: CarRatingProps) {
  if (rating === null) {
    return (
      <Badge variant="info-soft" className={className}>
        New listing
      </Badge>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1 text-body-sm", className)}>
      <span className="font-semibold tabular-nums text-foreground">{rating.toFixed(2)}</span>
      <Star className="size-3.5 fill-primary text-primary" aria-hidden />
      <span className="text-muted-foreground">
        ({trips} {trips === 1 ? "trip" : "trips"})
      </span>
    </span>
  );
}
