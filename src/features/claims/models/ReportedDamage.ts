/** A processed photo of damage reported in an inspection. */
export type DamagePhoto = { thumbnailUrl: string; largeUrl: string };

/** Damage the renter reported in the trip's inspections (backend `ReportedDamageResponse`). */
export type ReportedDamage = {
  damageId: string;
  stage: "CHECK_IN" | "CHECK_OUT";
  description: string | null;
  photos: DamagePhoto[];
  reportedAt: string;
  /** Found at return, so a claim may point at it. */
  claimable: boolean;
};
