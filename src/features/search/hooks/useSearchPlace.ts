"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { unwrap } from "@/lib/api/apiResult";
import { geocodePlace } from "../api/geocodingApi";
import type { Place } from "../models/Place";
import { placeSearchParams } from "../models/placeSearchParams";

export type SearchPlace =
  | { status: "none" }
  | { status: "loading"; query: string }
  | { status: "found"; query: string; place: Place }
  | { status: "not-found"; query: string };

/**
 * Business hook: the place in the URL. A Google Places suggestion chosen in the search bar comes with its point and
 * extent (`/search?location=Ohrid&lat=..&lng=..&bounds=..`) and is used as is; text typed without choosing
 * (`/search?location=Ohrid`) is looked up with the geocoder. The map centres on it; when there is none, or it is not
 * found, the map stays on the default place.
 */
export function useSearchPlace(): SearchPlace {
  const params = useSearchParams();
  const query = params.get("location")?.trim() ?? "";
  const chosen = placeSearchParams.read(params, query);
  const [lookup, setLookup] = useState<{ query: string; place: Place | null } | null>(null);

  useEffect(() => {
    if (!query || chosen) return;
    let cancelled = false;
    unwrap(geocodePlace(query))
      .catch(() => null)
      .then((place) => {
        if (!cancelled) setLookup({ query, place });
      });
    return () => {
      cancelled = true;
    };
    // `chosen` is derived from the URL, like `query`; only whether there is one matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, !!chosen]);

  if (chosen) return { status: "found", query, place: chosen };
  if (!query) return { status: "none" };
  if (lookup?.query !== query) return { status: "loading", query };
  return lookup.place ? { status: "found", query, place: lookup.place } : { status: "not-found", query };
}
