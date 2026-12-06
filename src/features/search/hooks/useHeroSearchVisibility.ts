"use client";

import { useAppSelector } from "@/store/hooks";
import { selectHeroSearchVisible } from "../store/searchSelectors";

/** True while the home page hero search bar is on screen. */
export function useHeroSearchVisibility() {
  return useAppSelector(selectHeroSearchVisible);
}
