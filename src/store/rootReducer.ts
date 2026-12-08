import { combineReducers } from "@reduxjs/toolkit";
import { balancesReducer } from "@/features/balances";
import { bookingReducer } from "@/features/booking";
import { claimsReducer } from "@/features/claims";
import { dashboardReducer } from "@/features/dashboard";
import { favouritesReducer } from "@/features/favourites";
import { hostsReducer } from "@/features/hosts";
import { inspectionsReducer } from "@/features/inspections";
import { listingReducer } from "@/features/listing";
import { messagingReducer } from "@/features/messaging";
import { paymentsReducer } from "@/features/payments";
import { rentersReducer } from "@/features/renters";
import { reviewsReducer } from "@/features/reviews";
import { searchReducer } from "@/features/search";
import { supportReducer } from "@/features/support";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  search: searchReducer,
  hosts: hostsReducer,
  listing: listingReducer,
  booking: bookingReducer,
  inspections: inspectionsReducer,
  messaging: messagingReducer,
  renters: rentersReducer,
  payments: paymentsReducer,
  balances: balancesReducer,
  favourites: favouritesReducer,
  reviews: reviewsReducer,
  dashboard: dashboardReducer,
  support: supportReducer,
  claims: claimsReducer,
});
