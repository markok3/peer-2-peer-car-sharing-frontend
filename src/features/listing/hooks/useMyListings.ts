"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectListingBusy, selectListingError, selectListingsInProgress, selectMyListings } from "../store/listingSelectors";
import { loadMyListings, pause, publish, resume, startNewListing } from "../store/listingThunks";

/** "My cars": the host's listings, starting a new one, pausing, resuming and listing a delisted car again. */
export function useMyListings() {
  const dispatch = useAppDispatch();
  const listings = useAppSelector(selectMyListings);
  const inProgress = useAppSelector(selectListingsInProgress);
  const busy = useAppSelector(selectListingBusy);
  const error = useAppSelector(selectListingError);

  useEffect(() => {
    dispatch(loadMyListings());
  }, [dispatch]);

  return {
    listings,
    inProgress,
    busy,
    error,
    start: useCallback(() => dispatch(startNewListing()).unwrap(), [dispatch]),
    pause: useCallback((id: string) => dispatch(pause(id)).unwrap(), [dispatch]),
    resume: useCallback((id: string) => dispatch(resume(id)).unwrap(), [dispatch]),
    relist: useCallback((id: string) => dispatch(publish(id)).unwrap(), [dispatch]),
  };
}
