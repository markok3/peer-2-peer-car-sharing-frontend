import { Badge } from "@/components/ui/badge";
import { caseStatusView, type CaseStatus } from "../models/CaseStatus";

/** Where a request stands, in the requester's words ("With support", "Waiting for you", "Solved"). */
export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const view = caseStatusView(status);
  return <Badge variant={view.variant}>{view.label}</Badge>;
}
