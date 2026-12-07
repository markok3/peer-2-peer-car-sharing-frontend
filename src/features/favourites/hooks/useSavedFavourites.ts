"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { takePendingSave } from "../lib/pendingSave";
import { selectSavedStatus, selectViewer } from "../store/favouritesSelectors";
import { loadSavedFavourites, saveFavourite } from "../store/favouritesThunks";

/**
 * Business hook: loads who is looking and which cars they saved, once per page load (every heart calls it; the thunk
 * runs only the first time). After a visitor logged in from a heart, saves the car they tapped.
 */
export function useSavedFavourites() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectSavedStatus);
  const viewer = useAppSelector(selectViewer);

  useEffect(() => {
    if (status === "idle") {
      dispatch(loadSavedFavourites());
    }
  }, [dispatch, status]);

  useEffect(() => {
    if (status !== "loaded" || viewer !== "renter") {
      return;
    }
    const listingId = takePendingSave();
    if (listingId) {
      dispatch(saveFavourite(listingId))
        .unwrap()
        .then(
          () => toast.success("Saved to your favourites", { id: "favourite-after-login" }),
          (error) => toast.error(error?.message ?? "We couldn't save that car.", { id: "favourite-after-login" }),
        );
    }
  }, [dispatch, status, viewer]);

  return { viewer, ready: status === "loaded" };
}
