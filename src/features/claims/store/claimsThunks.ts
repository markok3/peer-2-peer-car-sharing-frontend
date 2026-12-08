import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as claimsApi from "../api/claimsApi";
import type { ClaimListKey } from "../models/claimFormat";
import type { AnswerClaimInput } from "../schemas/answerClaimSchema";
import type { FileClaimInput } from "../schemas/fileClaimSchema";

const reject = (error: unknown) => error as ApiError;

const listFor = (key: ClaimListKey) => {
  if (key === "about-me") return claimsApi.getClaimsAboutMe();
  if (key === "mine") return claimsApi.getMyClaims();
  if (key.startsWith("mine:")) return claimsApi.getMyClaims(key.slice("mine:".length));
  return claimsApi.getTripClaims(key.slice("trip:".length));
};

/** A list of claims: the host's, one car's, the renter's or one trip's. */
export const loadClaimList = createAppAsyncThunk(
  "claims/loadClaimList",
  async (key: ClaimListKey, { rejectWithValue }) => {
    try {
      return await unwrap(listFor(key));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const loadClaim = createAppAsyncThunk("claims/loadClaim", async (claimId: string, { rejectWithValue }) => {
  try {
    return await unwrap(claimsApi.getClaim(claimId));
  } catch (error) {
    return rejectWithValue(reject(error));
  }
});

export const loadFilingOptions = createAppAsyncThunk(
  "claims/loadFilingOptions",
  async (bookingId: string, { rejectWithValue }) => {
    try {
      return await unwrap(claimsApi.getFilingOptions(bookingId));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const fileClaim = createAppAsyncThunk(
  "claims/fileClaim",
  async ({ bookingId, input }: { bookingId: string; input: FileClaimInput }, { rejectWithValue }) => {
    try {
      return await unwrap(claimsApi.fileClaim(bookingId, input));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const answerClaim = createAppAsyncThunk(
  "claims/answerClaim",
  async ({ claimId, input }: { claimId: string; input: AnswerClaimInput }, { rejectWithValue }) => {
    try {
      return await unwrap(claimsApi.answerClaim(claimId, input));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const commentOnClaim = createAppAsyncThunk(
  "claims/commentOnClaim",
  async ({ claimId, text }: { claimId: string; text: string }, { rejectWithValue }) => {
    try {
      return await unwrap(claimsApi.commentOnClaim(claimId, text));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);

export const withdrawClaim = createAppAsyncThunk(
  "claims/withdrawClaim",
  async (claimId: string, { rejectWithValue }) => {
    try {
      return await unwrap(claimsApi.withdrawClaim(claimId));
    } catch (error) {
      return rejectWithValue(reject(error));
    }
  },
);
