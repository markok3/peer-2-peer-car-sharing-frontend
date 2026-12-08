import type { ReportedDamage } from "./ReportedDamage";

/**
 * Whether the host can claim damage for a trip now, until when, and the damage the renter reported to point at
 * (backend `FilingOptionsResponse`).
 */
export type FilingOptions = {
  bookingId: string;
  listingId: string;
  carName: string | null;
  tripEndDate: string;
  fileBefore: string;
  canFile: boolean;
  whyNot: string | null;
  /** The trip's claim, when one was filed already. */
  claimId: string | null;
  currency: string;
  damages: ReportedDamage[];
};
