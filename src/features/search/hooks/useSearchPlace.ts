"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { unwrap } from "@/lib/api/apiResult";
import { geocodePlace } from "../api/geocodingApi";
import type { Place } from "../models/Place";

export type SearchPlace =
  | { status: "none" }
  | { status: "loading"; query: string }
  | { status: "found"; query: string; place: Place }
  | { status: "not-found"; query: string };

/**
 * Business hook: the place in the URL (`/search?location=Ohrid`), looked up with the geocoder. The map centres
 * on it; when there is none, or it is not found, the map stays on the default place.
 */
export function useSearchPlace(): SearchPlace {
  const query = useSearchParams().get("location")?.trim() ?? "";
  const [lookup, setLookup] = useState<{ query: string; place: Place | null } | null>(null);

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    unwrap(geocodePlace(query))
      .catch(() => null)
      .then((place) => {
        if (!cancelled) setLookup({ query, place });
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  if (!query) return { status: "none" };
  if (lookup?.query !== query) return { status: "loading", query };
  return lookup.place ? { status: "found", query, place: lookup.place } : { status: "not-found", query };
}
