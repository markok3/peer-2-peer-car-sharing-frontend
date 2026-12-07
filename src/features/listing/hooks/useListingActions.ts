"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type {
  DescribeCarRequest,
  DescribeVehicleRequest,
  SetAvailabilityRequest,
  SetGoalsRequest,
  SetMonthlyTripsRequest,
} from "../models/ListingRequests";
import { selectCurrentListing, selectListingBusy, selectListingError } from "../store/listingSelectors";
import { clearListingError } from "../store/listingSlice";
import {
  acknowledgeSafety,
  loadListing,
  publish,
  saveAvailability,
  saveCar,
  saveGoals,
  saveMonthlyTrips,
  savePhotos,
  saveVehicleDetails,
} from "../store/listingThunks";

/** Saving the steps of the listing open in "List your car". Each action resolves with the saved listing. */
export function useListingActions() {
  const dispatch = useAppDispatch();
  const listing = useAppSelector(selectCurrentListing);
  const busy = useAppSelector(selectListingBusy);
  const error = useAppSelector(selectListingError);
  const listingId = listing?.id ?? "";

  return {
    listing,
    busy,
    error,
    clearError: useCallback(() => dispatch(clearListingError()), [dispatch]),
    saveCar: (request: DescribeCarRequest) => dispatch(saveCar({ listingId, request })).unwrap(),
    saveGoals: (request: SetGoalsRequest) => dispatch(saveGoals({ listingId, request })).unwrap(),
    saveMonthlyTrips: (request: SetMonthlyTripsRequest) => dispatch(saveMonthlyTrips({ listingId, request })).unwrap(),
    saveAvailability: (request: SetAvailabilityRequest) => dispatch(saveAvailability({ listingId, request })).unwrap(),
    saveVehicleDetails: (request: DescribeVehicleRequest) =>
      dispatch(saveVehicleDetails({ listingId, request })).unwrap(),
    savePhotos: (photoIds: string[]) => dispatch(savePhotos({ listingId, request: photoIds })).unwrap(),
    acknowledgeSafety: (version: string) => dispatch(acknowledgeSafety({ listingId, request: version })).unwrap(),
    publish: () => dispatch(publish(listingId)).unwrap(),
    reload: useCallback(() => dispatch(loadListing(listingId)).unwrap(), [dispatch, listingId]),
  };
}
