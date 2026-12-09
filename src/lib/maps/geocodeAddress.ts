"use server";

import { serviceArea } from "@/config/serviceArea";
import type { ApiResult } from "@/lib/api/apiResult";

/**
 * Finds the coordinates of an address (a car's pick-up spot, a delivery address) with OpenStreetMap Nominatim (free,
 * at most one request a second, identified by a User-Agent). The fallback when there is no Google Maps key. Runs on
 * the server so the browser only talks to this app.
 */
export async function geocodeAddress(
  address: string,
  city: string,
): Promise<ApiResult<{ latitude: number; longitude: number; displayName: string } | null>> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", serviceArea.regionCode);
  url.searchParams.set("q", [address, city].filter(Boolean).join(", "));
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "peer-2-peer-car-sharing (development)", Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false, error: { status: response.status, error: "Geocoding failed", message: "Address lookup failed." } };
    }
    const hits = (await response.json()) as { lat: string; lon: string; display_name: string }[];
    const hit = hits[0];
    return {
      ok: true,
      data: hit ? { latitude: Number(hit.lat), longitude: Number(hit.lon), displayName: hit.display_name } : null,
    };
  } catch (cause) {
    return { ok: false, error: { status: 0, error: "Network error", message: String(cause) } };
  }
}
