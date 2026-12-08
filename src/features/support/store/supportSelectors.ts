import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectSupport = (state: RootState) => state.support;

export const selectSupportList = createSelector([selectSupport], (support) => ({
  cases: support.list.ids.map((id) => support.cases[id]).filter((supportCase) => supportCase !== undefined),
  status: support.list.status,
  error: support.list.error,
}));

export const selectSupportCase = (state: RootState, caseId: string) => state.support.cases[caseId];

export const selectCaseThread = (state: RootState, caseId: string) => state.support.threads[caseId];

export const selectUnreadCases = (state: RootState) => state.support.unread;
