"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectRentersSaveError, selectRentersSaving } from "../store/rentersSelectors";
import { closeRenterAccount } from "../store/rentersThunks";

/**
 * Settings → Login and security: close the renter account, then log out.
 *
 * @param logOut the auth feature's log-out server action, passed down from the page
 */
export function useCloseRenterAccount(logOut: () => Promise<void>) {
  const dispatch = useAppDispatch();
  const saving = useAppSelector(selectRentersSaving);
  const saveError = useAppSelector(selectRentersSaveError);
  const [open, setOpen] = useState(false);

  return {
    open,
    setOpen: (next: boolean) => !saving && setOpen(next),
    closing: saving,
    error: open ? (saveError?.message ?? null) : null,
    async confirm() {
      try {
        await dispatch(closeRenterAccount()).unwrap();
        await logOut();
      } catch {
        // The error is shown in the dialog.
      }
    },
  };
}
