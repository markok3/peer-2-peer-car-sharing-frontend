"use client";

import { useState } from "react";
import { usePaymentMethods } from "./usePaymentMethods";

/**
 * Checkout's "Pay with": the renter's saved cards. Until the renter picks one, the card they just added from checkout
 * is used, otherwise their default card. Expired cards are shown but can't be picked.
 */
export function useCheckoutCards() {
  const cards = usePaymentMethods();
  const [pickedId, setPickedId] = useState<string | null>(null);
  /** The cards there were when "Add card" was opened, to recognise the one added. */
  const [idsBeforeAdding, setIdsBeforeAdding] = useState<string[] | null>(null);

  const usable = cards.methods.filter((method) => !method.expired);
  const added = idsBeforeAdding ? usable.find((method) => !idsBeforeAdding.includes(method.id)) : undefined;
  const chosen =
    usable.find((method) => method.id === pickedId) ??
    added ??
    usable.find((method) => method.isDefault) ??
    usable[0] ??
    null;

  return {
    state: cards.state,
    error: cards.error,
    reload: cards.reload,
    methods: cards.methods,
    chosen,
    choose: setPickedId,
    adding: cards.adding,
    setAdding(open: boolean) {
      if (open) {
        setIdsBeforeAdding(cards.methods.map((method) => method.id));
        setPickedId(null);
      }
      cards.setAdding(open);
    },
  };
}
