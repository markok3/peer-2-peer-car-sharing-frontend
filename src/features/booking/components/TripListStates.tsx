import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholders while trips load. */
export function TripListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((key) => (
        <Skeleton key={key} className="h-28 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function TripListError({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <Alert variant="error">
      <AlertDescription className="flex flex-col items-start gap-2">
        <span>{message ?? "We couldn't load your trips."}</span>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}

type TripListEmptyProps = { icon: ReactNode; title: string; description: string; action?: ReactNode };

export function TripListEmpty({ icon, title, description, action }: TripListEmptyProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
