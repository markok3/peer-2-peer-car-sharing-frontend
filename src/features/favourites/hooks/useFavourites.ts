"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Favourite } from "../models/Favourite";
import { selectFavouritesError, selectListStatus, selectSavedList } from "../store/favouritesSelectors";
import { loadFavourites, removeFavourite, saveFavourite } from "../store/favouritesThunks";

/** Business hook of the Favourites page: the saved cars, and removing one with Undo. */
export function useFavourites() {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectSavedList);
  const status = useAppSelector(selectListStatus);
  const error = useAppSelector(selectFavouritesError);

  const load = useCallback(() => dispatch(loadFavourites()), [dispatch]);
  useEffect(() => {
    load();
  }, [load]);

  const remove = useCallback(
    (favourite: Favourite) => {
      const name = favourite.carName ?? "car";
      dispatch(removeFavourite(favourite.listingId))
        .unwrap()
        .then(
          () =>
            toast.success(`${name} removed from your favourites`, {
              action: {
                label: "Undo",
                onClick: () =>
                  dispatch(saveFavourite(favourite.listingId))
                    .unwrap()
                    .catch((saveError) => toast.error(saveError?.message ?? `We couldn't save the ${name} again.`)),
              },
            }),
          (removeError) => toast.error(removeError?.message ?? `We couldn't remove the ${name}. Please try again.`),
        );
    },
    [dispatch],
  );

  return {
    favourites,
    loading: favourites === null && status !== "failed",
    failed: status === "failed" && favourites === null,
    errorMessage: error?.message ?? "Something went wrong.",
    retry: load,
    remove,
  };
}
