"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { authRoutes } from "@/config/authRoutes";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { rememberPendingSave } from "../lib/pendingSave";
import { selectIsSaved } from "../store/favouritesSelectors";
import { removeFavourite, saveFavourite } from "../store/favouritesThunks";
import { useSavedFavourites } from "./useSavedFavourites";

/**
 * Business hook of one heart. A renter's tap saves or removes the car at once (optimistic) and puts the heart back with
 * a toast if the API refuses. A visitor's or a host's tap opens the login prompt instead.
 */
export function useFavouriteButton(listingId: string, label: string) {
  const dispatch = useAppDispatch();
  const { viewer } = useSavedFavourites();
  const saved = useAppSelector((state) => selectIsSaved(state, listingId));
  const [promptOpen, setPromptOpen] = useState(false);
  /** Where the login brings the visitor back to: this page, read when the heart is tapped. */
  const [returnTo, setReturnTo] = useState("/");

  const toggle = useCallback(() => {
    if (viewer !== "renter") {
      setReturnTo(`${window.location.pathname}${window.location.search}`);
      setPromptOpen(true);
      return;
    }
    const change = saved
      ? dispatch(removeFavourite(listingId)).unwrap()
      : dispatch(saveFavourite(listingId)).unwrap();
    change.catch((error) =>
        toast.error(error?.message ?? `We couldn't ${saved ? "remove" : "save"} the ${label}. Please try again.`),
      );
  }, [dispatch, label, listingId, saved, viewer]);

  const callbackUrl = encodeURIComponent(returnTo);

  return {
    saved,
    toggle,
    /** "host" when someone logged in to the host portal taps the heart. */
    viewer,
    prompt: {
      open: promptOpen,
      onOpenChange: setPromptOpen,
      loginHref: `${authRoutes.renter.login}?as=renter&callbackUrl=${callbackUrl}`,
      signupHref: `${authRoutes.renter.signup}?callbackUrl=${callbackUrl}`,
      /** Remembers the car, so it is saved once the visitor is back and logged in. */
      onLeaveToLogin: () => rememberPendingSave(listingId),
    },
  };
}
