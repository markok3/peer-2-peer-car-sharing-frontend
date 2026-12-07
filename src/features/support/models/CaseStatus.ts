/** A case as the requester sees it (backend `CaseStatus`; "on hold" is shown as open). */
export type CaseStatus = "NEW" | "OPEN" | "PENDING" | "ON_HOLD" | "SOLVED" | "CLOSED";

type StatusView = { label: string; variant: "info-soft" | "warning-soft" | "success-soft" | "neutral-soft" };

const STATUS: Record<CaseStatus, StatusView> = {
  NEW: { label: "Sent", variant: "info-soft" },
  OPEN: { label: "With support", variant: "info-soft" },
  ON_HOLD: { label: "With support", variant: "info-soft" },
  PENDING: { label: "Waiting for you", variant: "warning-soft" },
  SOLVED: { label: "Solved", variant: "success-soft" },
  CLOSED: { label: "Closed", variant: "neutral-soft" },
};

export const caseStatusView = (status: CaseStatus) => STATUS[status];
