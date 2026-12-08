import type { ClaimSide } from "./ClaimSide";

/** Where a damage claim stands (backend `ClaimStatus`). */
export type ClaimStatus = "FILED" | "ACCEPTED" | "IN_REVIEW" | "APPROVED" | "PARTLY_APPROVED" | "DENIED" | "WITHDRAWN";

type BadgeVariant = "info-soft" | "warning-soft" | "primary-soft" | "success-soft" | "neutral-soft";

const LABELS: Record<ClaimStatus, Record<ClaimSide, string>> = {
  FILED: { host: "Waiting for the renter", renter: "Waiting for your answer" },
  ACCEPTED: { host: "Accepted by the renter", renter: "You accepted" },
  IN_REVIEW: { host: "With our team", renter: "With our team" },
  APPROVED: { host: "Approved", renter: "Approved" },
  PARTLY_APPROVED: { host: "Partly approved", renter: "Partly approved" },
  DENIED: { host: "Denied", renter: "Denied" },
  WITHDRAWN: { host: "Withdrawn", renter: "Withdrawn" },
};

const VARIANTS: Record<ClaimStatus, BadgeVariant> = {
  FILED: "info-soft",
  ACCEPTED: "primary-soft",
  IN_REVIEW: "warning-soft",
  APPROVED: "success-soft",
  PARTLY_APPROVED: "success-soft",
  DENIED: "neutral-soft",
  WITHDRAWN: "neutral-soft",
};

export const claimStatusLabel = (status: ClaimStatus, side: ClaimSide) => LABELS[status]?.[side] ?? status;
export const claimStatusVariant = (status: ClaimStatus) => VARIANTS[status] ?? "neutral-soft";

/** Still going: the renter or our team still has to act. */
export const isClaimOpen = (status: ClaimStatus) => status === "FILED" || status === "IN_REVIEW";
