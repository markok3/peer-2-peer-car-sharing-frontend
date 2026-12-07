"use server";

import { callApi, callPublicApi } from "@/lib/api/serverApi";
import { queryString } from "@/lib/api/queryString";
import type { BlockDatesRequest, CalendarBlock, HostCalendar, HostCar } from "../models/HostCalendar";
import type { UnavailablePeriod } from "../models/UnavailablePeriod";

// Car calendars, backend module `booking`.

/** Public: the days a car can't be picked up (booked or blocked), merged; `to` is exclusive. */
export async function getUnavailablePeriods(listingId: string, from: string, to: string) {
  return callPublicApi<UnavailablePeriod[]>(
    `/v1/car-calendars/${encodeURIComponent(listingId)}/unavailable-periods${queryString({ from, to })}`,
  );
}

/** The host's cars that have a calendar. */
export async function getHostCars() {
  return callApi<HostCar[]>("/v1/host-calendars");
}

/** One car's trips, open requests and blocks; `to` is exclusive. */
export async function getHostCalendar(listingId: string, from: string, to: string) {
  return callApi<HostCalendar>(`/v1/host-calendars/${encodeURIComponent(listingId)}${queryString({ from, to })}`);
}

export async function blockDates(listingId: string, request: BlockDatesRequest) {
  return callApi<CalendarBlock>(`/v1/host-calendars/${encodeURIComponent(listingId)}/blocks`, {
    method: "POST",
    body: request,
  });
}

export async function unblockDates(listingId: string, blockId: string) {
  return callApi<void>(
    `/v1/host-calendars/${encodeURIComponent(listingId)}/blocks/${encodeURIComponent(blockId)}/removal`,
    { method: "POST" },
  );
}
