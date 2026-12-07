/** Backend `DamagePhotoResponse`. The URLs are null while Media is still processing the image. */
export type DamagePhoto = {
  imageId: string;
  processed: boolean;
  thumbnailUrl: string | null;
  mediumUrl: string | null;
  largeUrl: string | null;
};

/** Backend `CarDamageResponse`: a damage in a car's register. */
export type CarDamage = {
  id: string;
  listingId: string;
  description: string | null;
  photos: DamagePhoto[];
  /** ACTIVE: known damage. REPAIRED: the host fixed it (kept in the history). */
  status: "ACTIVE" | "REPAIRED";
  reportedAtStage: "CHECK_IN" | "CHECK_OUT";
  reportedAt: string;
  timesSeenAgain: number;
  lastSeenAt: string | null;
  repairedAt: string | null;
  repairNote: string | null;
};
