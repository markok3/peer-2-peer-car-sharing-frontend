"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DateRange } from "react-day-picker";
import { mapConfig } from "@/config/map";
import type { PickedPlace } from "@/lib/maps/places";
import type { SearchCriteria } from "../models/SearchCriteria";
import { placeSearchParams } from "../models/placeSearchParams";

/**
 * UI hook for the search bar. "Where" takes what is typed or a Google Places suggestion; a chosen suggestion goes to
 * /search with its point and extent, so the map goes straight there. Dates are not sent anywhere yet.
 */
export function useSearchForm(initial?: Partial<SearchCriteria>) {
  const router = useRouter();
  const [location, setLocationText] = useState(initial?.location ?? "");
  const [place, setPlace] = useState<PickedPlace | null>(null);
  const [dates, setDates] = useState<DateRange | undefined>(initial?.dates);
  const [startTime, setStartTime] = useState(initial?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "10:00");

  /** Typing drops a chosen suggestion: the text is looked up again when searching. */
  const setLocation = (text: string) => {
    setLocationText(text);
    setPlace(null);
  };

  const choosePlace = (picked: PickedPlace) => {
    setLocationText(picked.label);
    setPlace(picked);
  };

  const submit = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (place) placeSearchParams.write(params, place);
    router.push(params.size ? `/search?${params}` : "/search");
  };

  return {
    location,
    setLocation,
    choosePlace,
    /** Suggestions near the default place come first. */
    bias: mapConfig.defaultPlace,
    dates,
    setDates,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    submit,
  };
}
