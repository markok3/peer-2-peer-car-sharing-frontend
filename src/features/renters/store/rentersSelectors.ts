import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import { licenseStatusOf } from "../models/licenseStatus";

export const selectRenterAccount = (state: RootState) => state.renters.account;
export const selectRentersBusy = (state: RootState) => state.renters.busy;
export const selectRentersError = (state: RootState) => state.renters.error;

/** The license as the renter sees it, or null while the account is not loaded. */
export const selectLicenseStatus = createSelector([selectRenterAccount], (account) =>
  account ? licenseStatusOf(account) : null,
);
