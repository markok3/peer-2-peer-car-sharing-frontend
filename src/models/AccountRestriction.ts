/**
 * Why our team suspended or terminated a renter or host account, and until when its holder may appeal (backend
 * `AccountRestrictionResponse`, support v6; EU DSA Articles 17 and 20). Renters and hosts each have their own.
 */
export type AccountRestriction = {
  kind: "SUSPENSION" | "TERMINATION";
  reason: "FRAUD" | "SAFETY" | "POLICY_BREACH" | "PAYMENT_ABUSE" | "FALSE_IDENTITY" | "UNPAID_CLAIM" | "OTHER";
  /** The statement of reasons written to the account holder. */
  statement: string;
  decidedBy: string;
  decidedAt: string;
  appealUntil: string;
};

export const RESTRICTION_REASON: Record<AccountRestriction["reason"], string> = {
  FRAUD: "fraud",
  SAFETY: "the safety of others",
  POLICY_BREACH: "a breach of our rules",
  PAYMENT_ABUSE: "misuse of payments",
  FALSE_IDENTITY: "a false identity",
  UNPAID_CLAIM: "a damage claim left unpaid",
  OTHER: "another reason",
};

export const isAppealOpen = (restriction: AccountRestriction, now = Date.now()) =>
  new Date(restriction.appealUntil).getTime() > now;

export const formatRestrictionDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
