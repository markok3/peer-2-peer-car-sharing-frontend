import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectSupport = (state: RootState) => state.support;

export const selectSupportList = createSelector([selectSupport], (support) => ({
  cases: support.list.ids.map((id) => support.cases[id]).filter((supportCase) => supportCase !== undefined),
  status: support.list.status,
  error: support.list.error,
}));

/** My requests split into the ones still going and the ones done. */
export const selectGroupedCases = createSelector([selectSupportList], ({ cases }) => ({
  active: cases.filter((supportCase) => supportCase.status !== "SOLVED" && supportCase.status !== "CLOSED"),
  done: cases.filter((supportCase) => supportCase.status === "SOLVED" || supportCase.status === "CLOSED"),
}));

export const selectSupportCase = (state: RootState, caseId: string) => state.support.cases[caseId];

export const selectCaseThread = (state: RootState, caseId: string) => state.support.threads[caseId];

export const selectUnreadCases = (state: RootState) => state.support.unread;
