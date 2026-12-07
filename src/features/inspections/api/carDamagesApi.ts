"use server";

import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { CarDamage } from "../models/CarDamage";

// A car's damage register (`/v1/car-damages`), backend module `inspections`.

/** The car's known damage (not repaired). Public: renters see it on the car page. */
export async function getKnownDamage(listingId: string) {
  return callPublicApi<CarDamage[]>(`/v1/car-damages?listingId=${encodeURIComponent(listingId)}`);
}

/** The car's whole register, repaired damage included (the car's host). */
export async function getDamageHistory(listingId: string) {
  return callApi<CarDamage[]>(`/v1/car-damages/history?listingId=${encodeURIComponent(listingId)}`);
}

/** The host marks a damage as repaired; it stays in the register. */
export async function repairDamage(damageId: string, note: string | null) {
  return callApi<CarDamage>(`/v1/car-damages/${encodeURIComponent(damageId)}/repair`, {
    method: "POST",
    body: { note },
  });
}
