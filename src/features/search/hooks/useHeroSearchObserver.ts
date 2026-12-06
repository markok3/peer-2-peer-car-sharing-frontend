"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/store/hooks";
import { setHeroSearchVisible } from "../store/searchSlice";

/** Height of the sticky site header: the hero bar counts as hidden once it slides under it. */
const HEADER_HEIGHT = 64;

/** Watches the hero search bar and records in the store whether it is on screen. Attach the ref to the bar. */
export function useHeroSearchObserver<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => dispatch(setHeroSearchVisible(entry.isIntersecting)),
      { rootMargin: `-${HEADER_HEIGHT}px 0px 0px 0px` },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      dispatch(setHeroSearchVisible(true));
    };
  }, [dispatch]);

  return ref;
}
