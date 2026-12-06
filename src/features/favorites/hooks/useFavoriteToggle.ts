"use client";

import { useCallback, useState } from "react";

/** UI hook: local favourite state. Becomes a business hook on the favorites slice once saving exists. */
export function useFavoriteToggle(initial = false) {
  const [isFavorite, setIsFavorite] = useState(initial);
  const toggle = useCallback(() => setIsFavorite((value) => !value), []);
  return { isFavorite, toggle };
}
