"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { useCardFields } from "../provider/CardFields";
import { addCardSchema, type AddCardValues } from "../schemas/paymentSchemas";
import { beginCardSetup, finishCardSetup } from "../store/paymentsThunks";

/**
 * "Add a card": our backend starts a card setup, the provider's card fields confirm the card with the bank, then the
 * backend saves it. A setup the bank already confirmed is kept, so pressing the button again after a server error
 * never saves the same card twice. Must be used inside <CardFieldsProvider>.
 */
export function useAddCard(onAdded: () => void) {
  const dispatch = useAppDispatch();
  const cardFields = useCardFields();
  const [confirmedSetup, setConfirmedSetup] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<AddCardValues>({ resolver: zodResolver(addCardSchema), defaultValues: { holderName: "" } });

  const onSubmit = form.handleSubmit(
    async (values) => {
      setError(null);
      let setupId = confirmedSetup;
      if (!setupId) {
        if (!cardFields.complete) {
          cardFields.showErrors();
          return;
        }
        try {
          const setup = await dispatch(beginCardSetup()).unwrap();
          const outcome = await cardFields.confirmCardSetup(setup.clientToken, values.holderName);
          if (!outcome.ok) {
            setError(outcome.message);
            return;
          }
          setupId = setup.setupId;
          setConfirmedSetup(setupId);
        } catch (cause) {
          setError((cause as ApiError).message ?? "Your card could not be checked. Please try again.");
          return;
        }
      }
      try {
        await dispatch(finishCardSetup(setupId)).unwrap();
        setConfirmedSetup(null);
        cardFields.clear();
        form.reset();
        toast.success("Card saved");
        onAdded();
      } catch (cause) {
        setError((cause as ApiError).message ?? "Your card could not be saved. Please try again.");
      }
    },
    () => cardFields.showErrors(),
  );

  const busy = form.formState.isSubmitting;
  return {
    form,
    onSubmit,
    busy,
    error,
    /** The bank confirmed the card but saving it failed: the button retries saving only. */
    retrying: confirmedSetup !== null && !busy,
    /** The bank is checking the card (3-D Secure): the dialog must let the bank's window be used. */
    confirming: cardFields.confirming,
  };
}
