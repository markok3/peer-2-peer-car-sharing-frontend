"use server";

import { callApi } from "@/lib/api/serverApi";
import type { Booking } from "../models/Booking";
import type { CreateBookingRequest } from "../models/CreateBookingRequest";

/** Books a car as the logged-in renter (`POST /v1/bookings`), backend module `booking`. Confirmed at once. */
export async function createBooking(request: CreateBookingRequest) {
  return callApi<Booking>("/v1/bookings", { method: "POST", body: request });
}
