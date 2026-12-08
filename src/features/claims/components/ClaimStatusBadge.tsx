import { Badge } from "@/components/ui/badge";
import type { ClaimSide } from "../models/ClaimSide";
import { claimStatusLabel, claimStatusVariant, type ClaimStatus } from "../models/ClaimStatus";

export function ClaimStatusBadge({ status, side }: { status: ClaimStatus; side: ClaimSide }) {
  return <Badge variant={claimStatusVariant(status)}>{claimStatusLabel(status, side)}</Badge>;
}
