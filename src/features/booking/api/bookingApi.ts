"use server";

import { callApi } from "@/lib/api/serverApi";
import { queryString } from "@/lib/api/queryString";
import type { Booking, BookingStatus } from "../models/Booking";
import type { CancelBookingRequest } from "../models/CancelBookingRequest";
import type { CreateBookingRequest } from "../models/CreateBookingRequest";
import type { AcceptEarlyReturnRequest, RequestEarlyReturnRequest } from "../models/EarlyReturnRequests";

// Bookings and trips (`/v1/bookings`), backend module `booking`.

/** Books instantly or sends a request, as the car's host chose (`CONFIRMED` or `REQUESTED`). */
export async function createBooking(request: CreateBookingRequest) {
  return callApi<Booking>("/v1/bookings", { method: "POST", body: request });
}

export async function getBooking(bookingId: string) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}`);
}

/** The logged-in account's trips: as renter on the renter site, as host in the host portal. */
export async function getMyBookings(role: "RENTER" | "HOST", status?: BookingStatus) {
  return callApi<Booking[]>(`/v1/bookings/mine${queryString({ role, status })}`);
}

export async function acceptRequest(bookingId: string) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/acceptance`, { method: "POST" });
}

export async function declineRequest(bookingId: string, message: string | null) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/decline`, {
    method: "POST",
    body: { message },
  });
}

export async function startTrip(bookingId: string) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/trip-start`, { method: "POST" });
}

export async function endTrip(bookingId: string) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/completion`, { method: "POST" });
}

/** The renter or the host cancels a confirmed booking before pick-up; the host sends a reason. */
export async function cancelBooking(bookingId: string, request: CancelBookingRequest) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/cancellation`, {
    method: "POST",
    body: request,
  });
}

/** The renter of a trip under way asks to return the car on an earlier day. */
export async function requestEarlyReturn(bookingId: string, request: RequestEarlyReturnRequest) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/early-return`, {
    method: "POST",
    body: request,
  });
}

/** The renter withdraws their open request to return early. */
export async function withdrawEarlyReturn(bookingId: string) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/early-return/withdrawal`, { method: "POST" });
}

/** The host accepts the early return, optionally giving back part of the unused days. */
export async function acceptEarlyReturn(bookingId: string, request: AcceptEarlyReturnRequest) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/early-return/acceptance`, {
    method: "POST",
    body: request,
  });
}

/** The host keeps the booked return day. */
export async function declineEarlyReturn(bookingId: string, message: string | null) {
  return callApi<Booking>(`/v1/bookings/${encodeURIComponent(bookingId)}/early-return/decline`, {
    method: "POST",
    body: { message },
  });
}
