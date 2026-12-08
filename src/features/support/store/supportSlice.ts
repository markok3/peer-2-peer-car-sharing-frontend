import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import { mergeMessages, type CaseMessage } from "../models/CaseMessage";
import type { SupportCase } from "../models/SupportCase";
import {
  loadCaseThread,
  loadMyCases,
  loadOlderMessages,
  loadUnreadCases,
  markCaseRead,
  openAppeal,
  openCase,
  rateCase,
  sendCaseMessage,
  solveCase,
} from "./supportThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

type ThreadEntry = {
  messages: CaseMessage[];
  hasMore: boolean;
  oldestSequence: number | null;
  status: Loadable;
  loadingOlder: boolean;
  error: ApiError | null;
};

export type SupportState = {
  /** My requests, by id, and the order of the list (latest activity first). */
  cases: Record<string, SupportCase>;
  list: { ids: string[]; status: Loadable; error: ApiError | null };
  /** Case threads, by case id. */
  threads: Record<string, ThreadEntry>;
  /** Requests with a reply I haven't read (for badges). */
  unread: number;
};

const initialState: SupportState = {
  cases: {},
  list: { ids: [], status: "idle", error: null },
  threads: {},
  unread: 0,
};

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const threadEntry = (state: SupportState, caseId: string): ThreadEntry =>
  (state.threads[caseId] ??= {
    messages: [],
    hasMore: false,
    oldestSequence: null,
    status: "idle",
    loadingOlder: false,
    error: null,
  });

function storeCase(state: SupportState, supportCase: SupportCase) {
  state.cases[supportCase.id] = supportCase;
  if (!state.list.ids.includes(supportCase.id)) {
    state.list.ids.unshift(supportCase.id);
  }
}

const supportSlice = createSlice({
  name: "support",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadMyCases.pending, (state) => {
        state.list.status = "loading";
        state.list.error = null;
      })
      .addCase(loadMyCases.fulfilled, (state, { payload }) => {
        payload.forEach((supportCase) => (state.cases[supportCase.id] = supportCase));
        state.list = { ids: payload.map((supportCase) => supportCase.id), status: "loaded", error: null };
      })
      .addCase(loadMyCases.rejected, (state, { payload, error }) => {
        state.list.status = "failed";
        state.list.error = toError(payload, error.message);
      })
      .addCase(openCase.fulfilled, (state, { payload }) => storeCase(state, payload))
      .addCase(openAppeal.fulfilled, (state, { payload }) => storeCase(state, payload))
      .addCase(loadCaseThread.pending, (state, { meta }) => {
        const entry = threadEntry(state, meta.arg.caseId);
        if (!meta.arg.silent) {
          entry.status = "loading";
          entry.error = null;
        }
      })
      .addCase(loadCaseThread.fulfilled, (state, { payload }) => {
        storeCase(state, payload.supportCase);
        const entry = threadEntry(state, payload.supportCase.id);
        const first = entry.messages.length === 0;
        entry.messages = mergeMessages(entry.messages, payload.page.messages);
        if (first) {
          entry.hasMore = payload.page.hasMore;
          entry.oldestSequence = payload.page.oldestSequence;
        }
        entry.status = "loaded";
        entry.error = null;
      })
      .addCase(loadCaseThread.rejected, (state, { meta, payload, error }) => {
        const entry = threadEntry(state, meta.arg.caseId);
        if (!meta.arg.silent || entry.status !== "loaded") {
          entry.status = "failed";
          entry.error = toError(payload, error.message);
        }
      })
      .addCase(loadOlderMessages.pending, (state, { meta }) => {
        threadEntry(state, meta.arg.caseId).loadingOlder = true;
      })
      .addCase(loadOlderMessages.fulfilled, (state, { meta, payload }) => {
        const entry = threadEntry(state, meta.arg.caseId);
        entry.messages = mergeMessages(entry.messages, payload.messages);
        entry.hasMore = payload.hasMore;
        entry.oldestSequence = payload.oldestSequence;
        entry.loadingOlder = false;
      })
      .addCase(loadOlderMessages.rejected, (state, { meta }) => {
        threadEntry(state, meta.arg.caseId).loadingOlder = false;
      })
      .addCase(sendCaseMessage.fulfilled, (state, { meta, payload }) => {
        const entry = threadEntry(state, meta.arg.caseId);
        entry.messages = mergeMessages(entry.messages, [payload]);
      })
      .addCase(markCaseRead.fulfilled, (state, { payload }) => storeCase(state, payload))
      .addCase(solveCase.fulfilled, (state, { payload }) => storeCase(state, payload))
      .addCase(rateCase.fulfilled, (state, { payload }) => storeCase(state, payload))
      .addCase(loadUnreadCases.fulfilled, (state, { payload }) => {
        state.unread = payload;
      });
  },
});

export const supportReducer = supportSlice.reducer;
