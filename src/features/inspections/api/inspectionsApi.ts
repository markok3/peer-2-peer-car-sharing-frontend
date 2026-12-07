"use server";

import { callApi } from "@/lib/api/serverApi";
import type { InspectionStage, PhotoSlot, TripInspection } from "../models/TripInspection";

// Trip inspections (`/v1/trip-inspections`), backend module `inspections`: the renter's check-in at pick-up and
// check-out at return.

const base = (bookingId: string, stage?: InspectionStage) =>
  `/v1/trip-inspections/${encodeURIComponent(bookingId)}${stage ? `/${stage === "CHECK_IN" ? "check-in" : "check-out"}` : ""}`;

/** A trip's check-in and check-out (renter or host); empty until the renter opens one. */
export async function getTripInspections(bookingId: string) {
  return callApi<TripInspection[]>(base(bookingId));
}

/** The renter opens the check-in (from the pick-up day) or the check-out (from the return day), or resumes it. */
export async function openInspection(bookingId: string, stage: InspectionStage) {
  return callApi<TripInspection>(base(bookingId, stage), { method: "PUT" });
}

export async function attachPhoto(bookingId: string, stage: InspectionStage, slot: PhotoSlot, imageId: string) {
  return callApi<TripInspection>(`${base(bookingId, stage)}/photos/${slot.toLowerCase().replace("_", "-")}`, {
    method: "PUT",
    body: { imageId },
  });
}

export async function recordDashboard(
  bookingId: string,
  stage: InspectionStage,
  body: { imageId: string; odometerKm: number; fuelLevelEighths: number },
) {
  return callApi<TripInspection>(`${base(bookingId, stage)}/dashboard`, { method: "PUT", body });
}

export async function reportDamage(
  bookingId: string,
  stage: InspectionStage,
  body: {
    damageFound: boolean;
    stillThereIds: string[];
    newDamages: { description: string | null; imageIds: string[] }[];
  },
) {
  return callApi<TripInspection>(`${base(bookingId, stage)}/damage`, { method: "PUT", body });
}

/** Check-out of a delivered trip: where the renter left the car, with a photo (required at an airport). */
export async function markParkingSpot(
  bookingId: string,
  stage: InspectionStage,
  body: { latitude: number; longitude: number; note: string | null; imageId: string | null },
) {
  return callApi<TripInspection>(`${base(bookingId, stage)}/parking-spot`, { method: "PUT", body });
}

export async function completeInspection(bookingId: string, stage: InspectionStage) {
  return callApi<TripInspection>(`${base(bookingId, stage)}/completion`, { method: "POST" });
}
