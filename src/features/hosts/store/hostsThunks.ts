import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as hostsApi from "../api/hostsApi";
import type { ChangePayoutAccountRequest, SubmitDriverLicenseRequest } from "../models/HostRequests";

/** Wraps a server action that returns the updated account into a thunk that rejects with the API error. */
function accountThunk<Arg>(type: string, call: (arg: Arg) => ReturnType<typeof hostsApi.getMyHostAccount>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await unwrap(call(arg));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

export const fetchHostAccount = accountThunk<void>("hosts/fetchAccount", () => hostsApi.getMyHostAccount());

export const saveProfilePhoto = accountThunk<string>("hosts/saveProfilePhoto", (imageId) =>
  hostsApi.changeProfilePhoto(imageId),
);

export const verifyPhone = accountThunk<{ phoneNumber: string; code: string | null }>("hosts/verifyPhone", (arg) =>
  hostsApi.verifyPhoneNumber(arg.phoneNumber, arg.code),
);

export const saveDriverLicense = accountThunk<SubmitDriverLicenseRequest>("hosts/saveDriverLicense", (request) =>
  hostsApi.submitDriverLicense(request),
);

export const savePayoutAccount = accountThunk<ChangePayoutAccountRequest>("hosts/savePayoutAccount", (request) =>
  hostsApi.changePayoutAccount(request),
);

export const acceptHostAgreement = accountThunk<string>("hosts/acceptAgreement", (version) =>
  hostsApi.acceptAgreement(version),
);

export const activateHost = accountThunk<void>("hosts/activate", () => hostsApi.activateHostAccount());

/** Sends the SMS code; nothing to store, so it resolves with nothing. */
export const sendPhoneCode = createAppAsyncThunk(
  "hosts/sendPhoneCode",
  async (phoneNumber: string, { rejectWithValue }) => {
    try {
      await unwrap(hostsApi.requestPhoneCode(phoneNumber));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
