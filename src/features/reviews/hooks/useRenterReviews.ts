"use client";

import { useEffect, useState } from "react";
import type { ApiError } from "@/models/ApiError";
import { getRenterReviewsOfBooking } from "../api/reviewsApi";
import type { RenterReviews } from "../models/RenterReviews";

/**
 * What other hosts said about the renter of this booking, for the host's trip page only (one screen, loaded once, so
 * no store). The backend lets only the booking's host read it.
 */
export function useRenterReviews(bookingId: string) {
  const [reviews, setReviews] = useState<RenterReviews | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let active = true;
    getRenterReviewsOfBooking(bookingId).then((result) => {
      if (!active) return;
      if (result.ok) setReviews(result.data);
      else setError(result.error);
    });
    return () => {
      active = false;
    };
  }, [bookingId]);

  return { reviews, loading: !reviews && !error, error };
}
