"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DateRange } from "react-day-picker";
import type { SearchCriteria } from "../models/SearchCriteria";

/** UI hook for the search bar. Submitting goes to /search; criteria are not sent anywhere yet. */
export function useSearchForm(initial?: Partial<SearchCriteria>) {
  const router = useRouter();
  const [location, setLocation] = useState(initial?.location ?? "");
  const [dates, setDates] = useState<DateRange | undefined>(initial?.dates);
  const [startTime, setStartTime] = useState(initial?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "10:00");

  const submit = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    router.push(params.size ? `/search?${params}` : "/search");
  };

  return { location, setLocation, dates, setDates, startTime, setStartTime, endTime, setEndTime, submit };
}
