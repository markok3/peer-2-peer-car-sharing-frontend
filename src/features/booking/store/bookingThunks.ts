import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as bookingApi from "../api/bookingApi";
import type { CreateBookingRequest } from "../models/CreateBookingRequest";

/** Books a car for the chosen days; rejects with the API error. */
export const bookCar = createAppAsyncThunk(
  "booking/bookCar",
  async (request: CreateBookingRequest, { rejectWithValue }) => {
    try {
      return await unwrap(bookingApi.createBooking(request));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
