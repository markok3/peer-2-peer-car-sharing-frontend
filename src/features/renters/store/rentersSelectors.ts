import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import { licenseStatusOf } from "../models/licenseStatus";

export const selectRenterAccount = (state: RootState) => state.renters.account;
export const selectRentersBusy = (state: RootState) => state.renters.busy;
export const selectRentersError = (state: RootState) => state.renters.error;
export const selectRentersSaving = (state: RootState) => state.renters.saving;
export const selectRentersSaveError = (state: RootState) => state.renters.saveError;

/** The license as the renter sees it, or null while the account is not loaded. */
export const selectLicenseStatus = createSelector([selectRenterAccount], (account) =>
  account ? licenseStatusOf(account) : null,
);

/** "MJ" for Marija Jovanova: the avatar fallback in Settings. */
export const selectRenterInitials = createSelector([selectRenterAccount], (account) =>
  account ? `${account.firstName.charAt(0)}${account.lastName.charAt(0)}`.toUpperCase() : "",
);
