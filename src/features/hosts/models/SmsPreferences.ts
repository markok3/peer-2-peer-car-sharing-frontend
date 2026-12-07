/**
 * Backend `SmsPreferencesResponse`: which optional text messages the host gets on their verified mobile number.
 * Phone verification codes are always sent.
 */
export type SmsPreferences = {
  /** New requests, instant bookings, renters' cancellations and tomorrow's pick-ups and returns. */
  tripUpdates: boolean;
};
