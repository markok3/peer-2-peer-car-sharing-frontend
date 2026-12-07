"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { PaymentMethodView } from "../models/PaymentMethod";
import {
  selectMethodsState,
  selectPaymentMethodViews,
  selectPaymentsError,
  selectPendingMethodId,
} from "../store/paymentsSelectors";
import { clearPaymentsError } from "../store/paymentsSlice";
import { loadPaymentMethods, makeDefaultPaymentMethod, removePaymentMethod } from "../store/paymentsThunks";

/** Settings → Payments: the renter's saved cards, loaded when the tab opens; make one the default or remove one. */
export function usePaymentMethods() {
  const dispatch = useAppDispatch();
  const methods = useAppSelector(selectPaymentMethodViews);
  const state = useAppSelector(selectMethodsState);
  const pendingId = useAppSelector(selectPendingMethodId);
  const error = useAppSelector(selectPaymentsError);
  const [removing, setRemoving] = useState<PaymentMethodView | null>(null);
  const [adding, setAdding] = useState(false);
  const load = useCallback(() => dispatch(loadPaymentMethods()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    methods,
    state,
    pendingId,
    error: error?.message ?? null,
    reload: load,
    /** The "Add a card" dialog is open. */
    adding,
    setAdding,
    async makeDefault(method: PaymentMethodView) {
      try {
        await dispatch(makeDefaultPaymentMethod(method.id)).unwrap();
        toast.success(`${method.label} is now your default card`);
      } catch {
        // Shown from the store's error.
      }
    },
    /** The card waiting for "Remove" to be confirmed. */
    removing,
    askToRemove: (method: PaymentMethodView | null) => {
      dispatch(clearPaymentsError());
      setRemoving(method);
    },
    async confirmRemove() {
      if (!removing) return;
      try {
        await dispatch(removePaymentMethod(removing.id)).unwrap();
        toast.success(`${removing.label} removed`);
        setRemoving(null);
      } catch {
        // Shown in the dialog from the store's error.
      }
    },
  };
}
