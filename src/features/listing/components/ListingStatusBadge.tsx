import { Badge } from "@/components/ui/badge";
import { listingStatusLabels, type ListingStatus } from "../models/ListingEnums";

const variants: Record<ListingStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  IN_PROGRESS: "warning-soft",
  SUBMITTED: "info-soft",
  ACTIVE: "success-soft",
  PAUSED: "neutral-soft",
  DELISTED: "destructive-soft",
  REMOVED: "destructive-soft",
};

/** Status of a listing as hosts see it: In progress, Submitted, Listed, Paused, Delisted, Removed by us. */
export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  return <Badge variant={variants[status]}>{listingStatusLabels[status]}</Badge>;
}
