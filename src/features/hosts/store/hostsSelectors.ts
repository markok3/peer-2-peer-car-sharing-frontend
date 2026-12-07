import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import type { OnboardingItem } from "../models/HostAccount";

export const selectHostAccount = (state: RootState) => state.hosts.account;
export const selectHostsBusy = (state: RootState) => state.hosts.busy;
export const selectHostsError = (state: RootState) => state.hosts.error;

/** Which host steps are done (the account has what each step asks for). */
export const selectHostStepsDone = createSelector([selectHostAccount], (account) => {
  const missing = new Set<OnboardingItem>(account?.missingForActivation ?? []);
  return {
    loaded: account !== null,
    active: account?.status === "ACTIVE",
    profilePhoto: account !== null && !missing.has("PROFILE_PHOTO"),
    phoneNumber: account !== null && !missing.has("PHONE_NUMBER"),
    payout: account !== null && !missing.has("PAYOUT_ACCOUNT"),
    agreement: account !== null && !missing.has("CONTRACTOR_AGREEMENT"),
  };
});

/** "MJ" for Marko Jovanov: the avatar fallback in Settings. */
export const selectHostInitials = createSelector([selectHostAccount], (account) =>
  account ? `${account.firstName.charAt(0)}${account.lastName.charAt(0)}`.toUpperCase() : "",
);
