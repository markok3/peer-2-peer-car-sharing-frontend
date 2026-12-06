import { combineReducers } from "@reduxjs/toolkit";
import { searchReducer } from "@/features/search";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  search: searchReducer,
});
