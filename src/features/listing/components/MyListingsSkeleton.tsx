import { Card, CardAction, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for "My cars" while the host's listings load: cards shaped like the real ones. */
export function MyListingsSkeleton() {
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading your cars">
      {[0, 1, 2].map((index) => (
        <li key={index}>
          <Card className="h-full overflow-hidden pt-0">
            <Skeleton className="aspect-[4/3] rounded-none" />
            <CardHeader>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <CardAction>
                <Skeleton className="h-6 w-20 rounded-full" />
              </CardAction>
            </CardHeader>
            <CardFooter className="mt-auto gap-2">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-9 w-16" />
            </CardFooter>
          </Card>
        </li>
      ))}
    </ul>
  );
}
