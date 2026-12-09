"use server";

import { serviceArea } from "@/config/serviceArea";
import type { ApiResult } from "@/lib/api/apiResult";
import type { Place } from "../models/Place";

type NominatimHit = {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  /** [south, north, west, east] */
  boundingbox?: [string, string, string, string];
};

/**
 * Finds the place the renter typed in "Where" (a city, an area or an address) with OpenStreetMap Nominatim, the
 * same free geocoder the listing wizard uses (no API key; at most one request a second, identified by a
 * User-Agent). Resolves with `null` when nothing matches. Runs on the server so the browser only talks to this app.
 */
export async function geocodePlace(query: string): Promise<ApiResult<Place | null>> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", serviceArea.regionCode);
  url.searchParams.set("q", query);
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "peer-2-peer-car-sharing (development)", Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false, error: { status: response.status, error: "Geocoding failed", message: "Place lookup failed." } };
    }
    const hit = ((await response.json()) as NominatimHit[])[0];
    if (!hit) {
      return { ok: true, data: null };
    }
    const box = hit.boundingbox?.map(Number);
    return {
      ok: true,
      data: {
        latitude: Number(hit.lat),
        longitude: Number(hit.lon),
        name: hit.name || hit.display_name,
        bounds: box && box.every(Number.isFinite) ? { south: box[0], north: box[1], west: box[2], east: box[3] } : undefined,
      },
    };
  } catch (cause) {
    return { ok: false, error: { status: 0, error: "Network error", message: String(cause) } };
  }
}
