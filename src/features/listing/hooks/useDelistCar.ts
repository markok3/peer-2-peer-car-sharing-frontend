"use client";

import { useCallback, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import type { ApiError } from "@/models/ApiError";
import { delist } from "../store/listingThunks";

/**
 * "Delist" on My cars (car removal v1): the confirmation dialog's state and the call. The backend refuses while the
 * car is out on a trip; that answer shows inside the dialog, which stays open.
 */
export function useDelistCar(listingId: string) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [delisting, setDelisting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeOpen = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) setError(null);
  }, []);

  const confirm = useCallback(async () => {
    setDelisting(true);
    setError(null);
    try {
      await dispatch(delist(listingId)).unwrap();
      setOpen(false);
    } catch (failure) {
      setError((failure as ApiError | undefined)?.message ?? "The car couldn't be delisted. Try again.");
    } finally {
      setDelisting(false);
    }
  }, [dispatch, listingId]);

  return { open, setOpen: changeOpen, delisting, error, confirm };
}
