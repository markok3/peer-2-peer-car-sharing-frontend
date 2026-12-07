/**
 * Backend `EmailPreferencesResponse` (renters and hosts alike): which optional emails the person wants. Account and
 * security emails are always sent and have no switch.
 */
export type EmailPreferences = {
  /** Booking requests, confirmations, cancellations and trips. */
  tripUpdates: boolean;
  /** Tips, news and offers; only with the person's consent. */
  tipsAndOffers: boolean;
};
