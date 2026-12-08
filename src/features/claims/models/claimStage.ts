import { formatClaimMoment, formatClaimMoney } from "./claimFormat";
import type { ClaimPayment } from "./ClaimPayment";
import type { ClaimSide } from "./ClaimSide";
import type { ClaimStatus } from "./ClaimStatus";

type BadgeVariant = "info-soft" | "warning-soft" | "primary-soft" | "success-soft" | "neutral-soft";

/** What the resolution centre needs to know about a claim (a summary or the whole claim). */
type StagedClaim = {
  status: ClaimStatus;
  claimedAmount: number;
  owedAmount: number | null;
  currency: string;
  answerDueAt: string;
  hostName: string;
  renterName: string;
  payment: ClaimPayment | null;
};

/**
 * Where a claim stands for one side, after its payment too (claims v2): a short label, the next step in words, and
 * whether this side must act now (answer, or pay).
 */
export type ClaimStage = {
  label: string;
  variant: BadgeVariant;
  nextStep: string;
  action: "answer" | "pay" | null;
  open: boolean;
};

const owesAmount = (status: ClaimStatus) =>
  status === "ACCEPTED" || status === "APPROVED" || status === "PARTLY_APPROVED";

export function claimStage(claim: StagedClaim, side: ClaimSide): ClaimStage {
  const renter = side === "renter";
  switch (claim.status) {
    case "FILED":
      return renter
        ? {
            label: "Answer needed",
            variant: "warning-soft",
            nextStep: `Accept or dispute by ${formatClaimMoment(claim.answerDueAt)}`,
            action: "answer",
            open: true,
          }
        : {
            label: "Waiting for the renter",
            variant: "info-soft",
            nextStep: `${claim.renterName} can answer until ${formatClaimMoment(claim.answerDueAt)}`,
            action: null,
            open: true,
          };
    case "IN_REVIEW":
      return {
        label: "With our team",
        variant: "warning-soft",
        nextStep: "Our team is reviewing it and emails you both the decision",
        action: null,
        open: true,
      };
    case "DENIED":
      return { label: "Denied", variant: "neutral-soft", nextStep: "Nothing is owed", action: null, open: false };
    case "WITHDRAWN":
      return { label: "Withdrawn", variant: "neutral-soft", nextStep: "Nothing is owed", action: null, open: false };
    default:
      break;
  }
  if (!owesAmount(claim.status)) {
    return { label: claim.status, variant: "neutral-soft", nextStep: "", action: null, open: false };
  }
  const owed = formatClaimMoney(claim.payment?.due ?? claim.owedAmount ?? claim.claimedAmount, claim.currency);
  const payment = claim.payment;
  // Security deposit v1: the renter's deposit paid the claim, all of it or the first part.
  const fromDeposit = payment && payment.fromDeposit > 0 ? formatClaimMoney(payment.fromDeposit, claim.currency) : null;
  if (payment?.status === "PAID" && payment.due <= 0 && fromDeposit) {
    return {
      label: "Paid",
      variant: "success-soft",
      nextStep: renter
        ? `Your security deposit paid ${fromDeposit}`
        : `${claim.renterName}'s security deposit paid ${fromDeposit}. It's in your balance`,
      action: null,
      open: false,
    };
  }
  if (payment?.status === "PAID") {
    const deposit = fromDeposit ? `, after the ${fromDeposit} deposit` : "";
    return {
      label: "Paid",
      variant: "success-soft",
      nextStep: renter
        ? `You paid ${owed}${deposit}${payment.paidAt ? ` on ${formatClaimMoment(payment.paidAt)}` : ""}`
        : `${claim.renterName} paid ${owed}${deposit}. It's in your balance`,
      action: null,
      open: false,
    };
  }
  // Claims v3: the renter left it unpaid, so our protection fund paid the host. The renter still owes it.
  if (payment?.coveredAt && !renter) {
    return {
      label: "Paid by us",
      variant: "success-soft",
      nextStep: `Our protection fund paid you ${owed}. It's in your balance`,
      action: null,
      open: false,
    };
  }
  if (payment?.status === "PAYING" || payment?.status === "PROCESSING") {
    return {
      label: "Payment processing",
      variant: "info-soft",
      nextStep: "The bank is processing the payment",
      action: null,
      open: true,
    };
  }
  if (!payment) {
    return {
      label: "Payment being prepared",
      variant: "info-soft",
      nextStep: renter ? `You owe ${owed}. Paying opens in a moment` : `${claim.renterName} owes ${owed}`,
      action: null,
      open: true,
    };
  }
  if (payment.overdue) {
    return renter
      ? {
          label: "Overdue",
          variant: "warning-soft",
          nextStep: `Pay ${owed} to book trips again`,
          action: "pay",
          open: true,
        }
      : {
          label: "Overdue",
          variant: "warning-soft",
          nextStep: `${claim.renterName} owes ${owed}. We're collecting it`,
          action: null,
          open: true,
        };
  }
  const payBy = payment.payBy ? ` by ${formatClaimMoment(payment.payBy)}` : "";
  return renter
    ? { label: "Payment due", variant: "primary-soft", nextStep: `Pay ${owed}${payBy}`, action: "pay", open: true }
    : {
        label: "Waiting for payment",
        variant: "primary-soft",
        nextStep: `${claim.renterName} owes ${owed}`,
        action: null,
        open: true,
      };
}
