import type { RootState } from "@/store/store";

export const selectHomeCategory = (state: RootState) => state.search.homeCategory;
export const selectHeroSearchVisible = (state: RootState) => state.search.heroSearchVisible;
