import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CollectionCategory } from "@/features/listing";

export type SearchState = {
  /** Home page category tab; drives the hero image and the rows of cars. */
  homeCategory: CollectionCategory;
  /** Whether the hero search bar is on screen; when it is not, the header shows the compact bar. */
  heroSearchVisible: boolean;
};

const initialState: SearchState = {
  homeCategory: "all",
  heroSearchVisible: true,
};

export const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    setHomeCategory(state, action: PayloadAction<CollectionCategory>) {
      state.homeCategory = action.payload;
    },
    setHeroSearchVisible(state, action: PayloadAction<boolean>) {
      state.heroSearchVisible = action.payload;
    },
  },
});

export const { setHomeCategory, setHeroSearchVisible } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;
