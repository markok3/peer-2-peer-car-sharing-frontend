"use client";

import { useState } from "react";

/** The car page's photo viewer: open at the photo that was clicked. */
export function useCarGallery() {
  const [openAt, setOpenAt] = useState<number | null>(null);
  return {
    open: openAt !== null,
    startIndex: openAt ?? 0,
    show: (index = 0) => setOpenAt(index),
    onOpenChange: (open: boolean) => {
      if (!open) setOpenAt(null);
    },
  };
}
