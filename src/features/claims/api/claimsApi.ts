"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ClaimSummary } from "../models/ClaimSummary";
import type { DamageClaim } from "../models/DamageClaim";
import type { FilingOptions } from "../models/FilingOptions";
import type { AnswerClaimInput } from "../schemas/answerClaimSchema";
import type { FileClaimInput } from "../schemas/fileClaimSchema";

// Damage claims (backend module `claims`, `/v1/claims/**`): hosts file a claim after a trip, renters accept or dispute
// it, our team decides disputed ones in the staff console.

const claimPath = (claimId: string) => `/v1/claims/${encodeURIComponent(claimId)}`;

/** Host: whether I can claim damage for this trip now, and the damage the renter reported. */
export async function getFilingOptions(bookingId: string) {
  return callApi<FilingOptions>(`/v1/claims/filing?bookingId=${encodeURIComponent(bookingId)}`);
}

/** Host: files a claim about one of my trips. */
export async function fileClaim(bookingId: string, input: FileClaimInput) {
  return callApi<DamageClaim>("/v1/claims", {
    method: "POST",
    body: {
      bookingId,
      items: input.items.map((item) => ({
        description: item.description.trim(),
        estimate: item.estimate.trim(),
        damageIds: item.damageIds,
        photoIds: item.photoIds,
      })),
    },
  });
}

/** Host: the claims I filed, newest first; only one car's with `listingId`. */
export async function getMyClaims(listingId?: string) {
  const query = listingId ? `?listingId=${encodeURIComponent(listingId)}` : "";
  return callApi<ClaimSummary[]>(`/v1/claims/mine${query}`);
}

/** Renter: the claims hosts filed about my trips, newest first. */
export async function getClaimsAboutMe() {
  return callApi<ClaimSummary[]>("/v1/claims/about-me");
}

/** Host or renter: the claim about one of my trips (an empty list when there is none). */
export async function getTripClaims(bookingId: string) {
  return callApi<ClaimSummary[]>(`/v1/claims?bookingId=${encodeURIComponent(bookingId)}`);
}

export async function getClaim(claimId: string) {
  return callApi<DamageClaim>(claimPath(claimId));
}

/** Renter: accepts the claim, or disputes it with a reason. */
export async function answerClaim(claimId: string, input: AnswerClaimInput) {
  const comment = input.comment.trim();
  return callApi<DamageClaim>(`${claimPath(claimId)}/answer`, {
    method: "POST",
    body: { accept: input.answer === "ACCEPT", comment: comment === "" ? null : comment },
  });
}

export async function commentOnClaim(claimId: string, text: string) {
  return callApi<DamageClaim>(`${claimPath(claimId)}/comments`, { method: "POST", body: { text: text.trim() } });
}

/** Host: withdraws a claim the renter or our team still has to act on. */
export async function withdrawClaim(claimId: string) {
  return callApi<DamageClaim>(`${claimPath(claimId)}/withdrawal`, { method: "POST" });
}
