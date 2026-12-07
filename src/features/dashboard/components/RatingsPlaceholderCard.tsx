import { Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/** Ratings arrive with the reviews feature; until then this card says so. */
export function RatingsPlaceholderCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ratings</CardTitle>
        <CardDescription>Your average rating and what renters say about their trips.</CardDescription>
      </CardHeader>
      <CardContent>
        <Empty className="border border-dashed p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Star />
            </EmptyMedia>
            <EmptyTitle>No ratings yet</EmptyTitle>
            <EmptyDescription>Once renters can review their trips, your ratings show up here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  );
}
