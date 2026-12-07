import { combineReducers } from "@reduxjs/toolkit";
import { bookingReducer } from "@/features/booking";
import { hostsReducer } from "@/features/hosts";
import { listingReducer } from "@/features/listing";
import { rentersReducer } from "@/features/renters";
import { searchReducer } from "@/features/search";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  search: searchReducer,
  hosts: hostsReducer,
  listing: listingReducer,
  booking: bookingReducer,
  renters: rentersReducer,
});
