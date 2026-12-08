import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as supportApi from "../api/supportApi";
import type { CaseAbout } from "../models/SupportSide";
import type { AppealInput } from "../schemas/appealSchema";
import type { NewCaseInput } from "../schemas/newCaseSchema";
import type { RateCaseInput } from "../schemas/rateCaseSchema";

const reject = (error: unknown) => error as ApiError;

export const loadMyCases = createAppAsyncThunk("support/loadMyCases", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(supportApi.getMyCases());
  } catch (error) {
    return rejectWithValue(reject(error));
  }
});

export const openCase = createAppAsyncThunk(
  "support/openCase",
  async ({ input, about }: { input: NewCaseInput; about: CaseAbout }, { rejectWithValue }) => {
    try {
      return await unwrap(supportApi.openCase(input, about));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const openAppeal = createAppAsyncThunk(
  "support/openAppeal",
  async (input: AppealInput, { rejectWithValue }) => {
    try {
      return await unwrap(supportApi.openAppeal(input));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

/**
 * A case and the latest page of its thread. `silent` (polling) keeps what is shown while it loads and ignores a
 * failure: the next poll tries again.
 */
export const loadCaseThread = createAppAsyncThunk(
  "support/loadCaseThread",
  async ({ caseId }: { caseId: string; silent?: boolean }, { rejectWithValue }) => {
    try {
      return await unwrap(supportApi.getCaseThread(caseId));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const loadOlderMessages = createAppAsyncThunk(
  "support/loadOlderMessages",
  async ({ caseId, before }: { caseId: string; before: number }, { rejectWithValue }) => {
    try {
      return await unwrap(supportApi.getOlderMessages(caseId, before));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

/** Sends a message, then reloads the case (a reply reopens a solved case and changes its status). */
export const sendCaseMessage = createAppAsyncThunk(
  "support/sendMessage",
  async (
    { caseId, text, photoIds }: { caseId: string; text: string; photoIds: string[] },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const message = await unwrap(supportApi.writeMessage(caseId, text, photoIds));
      void dispatch(loadCaseThread({ caseId, silent: true }));
      return message;
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const markCaseRead = createAppAsyncThunk(
  "support/markRead",
  async ({ caseId, upToSequence }: { caseId: string; upToSequence: number }, { dispatch, rejectWithValue }) => {
    try {
      const supportCase = await unwrap(supportApi.markCaseRead(caseId, upToSequence));
      void dispatch(loadUnreadCases());
      return supportCase;
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const solveCase = createAppAsyncThunk("support/solve", async (caseId: string, { dispatch, rejectWithValue }) => {
  try {
    const supportCase = await unwrap(supportApi.solveCase(caseId));
    void dispatch(loadCaseThread({ caseId, silent: true }));
    return supportCase;
  } catch (error) {
    return rejectWithValue(reject(error));
  }
});

export const rateCase = createAppAsyncThunk(
  "support/rate",
  async ({ caseId, input }: { caseId: string; input: RateCaseInput }, { rejectWithValue }) => {
    try {
      return await unwrap(supportApi.rateCase(caseId, input));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const loadUnreadCases = createAppAsyncThunk("support/loadUnread", async (_: void, { rejectWithValue }) => {
  try {
    return (await unwrap(supportApi.getUnreadCases())).cases;
  } catch (error) {
    return rejectWithValue(reject(error));
  }
});
