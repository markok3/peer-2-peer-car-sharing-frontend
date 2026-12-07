import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for the "What you will need" card while the host's listings load. */
export function StartListingSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading">
      <CardHeader>
        <Skeleton className="h-6 w-48" />
      </CardHeader>
      <CardContent className="space-y-3">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex gap-3">
            <Skeleton className="size-5 shrink-0 rounded-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        ))}
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-32" />
      </CardFooter>
    </Card>
  );
}
