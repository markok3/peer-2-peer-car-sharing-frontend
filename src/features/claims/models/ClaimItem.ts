import type { ReportedDamage } from "./ReportedDamage";

/** A host's photo on a claim; URLs only once Media has processed it. */
export type ClaimPhoto = {
  imageId: string;
  status: "PROCESSING" | "READY" | "REJECTED";
  thumbnailUrl: string | null;
  largeUrl: string | null;
};

/** One thing the host claims for (backend `ClaimItemResponse`). */
export type ClaimItem = { description: string; estimate: number; damages: ReportedDamage[]; photos: ClaimPhoto[] };
