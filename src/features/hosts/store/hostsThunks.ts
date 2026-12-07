import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { EmailChangeValues, NameValues } from "@/lib/forms/accountSchemas";
import * as hostsApi from "../api/hostsApi";
import type { ChangePayoutAccountRequest } from "../models/HostRequests";
import type { SmsPreferences } from "../models/SmsPreferences";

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

export const verifyPhone = accountThunk<{ phoneNumber: string; code: string }>("hosts/verifyPhone", (arg) =>
  hostsApi.verifyPhoneNumber(arg.phoneNumber, arg.code),
);

export const savePayoutAccount = accountThunk<ChangePayoutAccountRequest>("hosts/savePayoutAccount", (request) =>
  hostsApi.changePayoutAccount(request),
);

export const acceptHostAgreement = accountThunk<string>("hosts/acceptAgreement", (version) =>
  hostsApi.acceptAgreement(version),
);

export const activateHost = accountThunk<void>("hosts/activate", () => hostsApi.activateHostAccount());

export const saveHostEmailPreferences = accountThunk<EmailPreferences>("hosts/saveEmailPreferences", (preferences) =>
  hostsApi.changeEmailPreferences(preferences),
);

export const saveHostSmsPreferences = accountThunk<SmsPreferences>("hosts/saveSmsPreferences", (preferences) =>
  hostsApi.changeSmsPreferences(preferences),
);

export const closeHostAccount = accountThunk<void>("hosts/closeAccount", () => hostsApi.closeMyHostAccount());

/** Settings → Profile: saves the legal name (in Keycloak and the account). */
export const saveHostName = accountThunk<NameValues>("hosts/saveName", (name) => hostsApi.changeName(name));

/** Settings → Profile: asks to change the email; resolves with the account showing the pending change. */
export const requestHostEmailChange = accountThunk<EmailChangeValues>("hosts/requestEmailChange", (request) =>
  hostsApi.requestEmailChange({ newEmail: request.newEmail, currentPassword: request.currentPassword }),
);

/** The confirmation link's page: switches the account to the pending email. */
export const confirmHostEmailChange = accountThunk<string>("hosts/confirmEmailChange", (token) =>
  hostsApi.confirmEmailChange(token),
);

export const cancelHostEmailChange = accountThunk<void>("hosts/cancelEmailChange", () =>
  hostsApi.cancelEmailChange(),
);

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

/** Settings → Login and security: changes the password. Nothing to keep in the store. */
export const changeHostPassword = createAppAsyncThunk(
  "hosts/changePassword",
  async (request: { currentPassword: string; newPassword: string }, { rejectWithValue }) => {
    try {
      await unwrap(hostsApi.changePassword(request));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
