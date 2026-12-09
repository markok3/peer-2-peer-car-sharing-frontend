"use client";

import { useEffect, useRef } from "react";

/**
 * For a row of tabs that scrolls sideways on phones: scrolls the active tab (`data-state="active"`) into view whenever
 * `activeKey` changes, so a deep link to the last tab doesn't open with that tab cut off at the edge. Only the row
 * scrolls, never the page.
 */
export function useScrollActiveTabIntoView<T extends HTMLElement>(activeKey: string | undefined) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const row = ref.current;
    const tab = row?.querySelector<HTMLElement>('[data-state="active"]');
    if (!row || !tab) return;
    const rowBox = row.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    if (tabBox.right > rowBox.right) {
      row.scrollLeft += tabBox.right - rowBox.right + 16;
    } else if (tabBox.left < rowBox.left) {
      row.scrollLeft -= rowBox.left - tabBox.left + 16;
    }
  }, [activeKey]);
  return ref;
}
