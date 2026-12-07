"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CardFieldsContext } from "../cardFieldsContext";
import type { CardFieldsHandle } from "../cardFieldsContract";

/**
 * Local development stand-in for the payment provider's card fields (the backend's fake payment gateway accepts any
 * setup). Test cards: 4242 4242 4242 4242 is accepted, 4000 0000 0000 0002 is declined; any future expiry, any CVC.
 * Like the real provider's fields, the card number never goes to our backend.
 */
type FakeCard = { number: string; expiry: string; cvc: string };
type Errors = Partial<Record<keyof FakeCard, string>>;

const DECLINED = "4000000000000002";

function validate(card: FakeCard): Errors {
  const errors: Errors = {};
  const digits = card.number.replace(/\s/g, "");
  if (!/^\d{13,19}$/.test(digits)) errors.number = "Enter the card number.";
  const expiry = /^(\d{2})\s*\/\s*(\d{2})$/.exec(card.expiry.trim());
  if (!expiry || Number(expiry[1]) < 1 || Number(expiry[1]) > 12) {
    errors.expiry = "Enter the expiry date as MM/YY.";
  } else {
    const now = new Date();
    const months = (2000 + Number(expiry[2])) * 12 + Number(expiry[1]);
    if (months < now.getFullYear() * 12 + now.getMonth() + 1) errors.expiry = "This card has expired.";
  }
  if (!/^\d{3,4}$/.test(card.cvc.trim())) errors.cvc = "Enter the 3 or 4 digits on the back.";
  return errors;
}

type FakeContext = { card: FakeCard; setCard: (card: FakeCard) => void; errors: Errors; shown: boolean; handle: CardFieldsHandle };
const Context = createContext<FakeContext | null>(null);

/**
 * @param loading true while the app is still asking the backend which provider runs (the fields show a skeleton)
 */
export function FakeCardFieldsProvider({ children, loading = false }: { children: React.ReactNode; loading?: boolean }) {
  const [card, setCard] = useState<FakeCard>({ number: "", expiry: "", cvc: "" });
  const [shown, setShown] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const errors = useMemo(() => validate(card), [card]);
  const clear = useCallback(() => {
    setCard({ number: "", expiry: "", cvc: "" });
    setShown(false);
  }, []);

  const handle = useMemo<CardFieldsHandle>(
    () => ({
      complete: !loading && Object.keys(errors).length === 0,
      confirming,
      showErrors: () => setShown(true),
      async confirmCardSetup() {
        setConfirming(true);
        try {
          await new Promise((resolve) => setTimeout(resolve, 600));
          return card.number.replace(/\s/g, "") === DECLINED
            ? { ok: false, message: "Your card was declined. Try another card." }
            : { ok: true };
        } finally {
          setConfirming(false);
        }
      },
      clear,
    }),
    [errors, card.number, clear, confirming, loading],
  );

  return (
    <Context.Provider value={{ card, setCard, errors, shown, handle }}>
      <CardFieldsContext.Provider value={{ handle, Fields: loading ? FieldsSkeleton : FakeCardFields }}>
        {children}
      </CardFieldsContext.Provider>
    </Context.Provider>
  );
}

function FieldsSkeleton() {
  return <Skeleton className="h-32 w-full" />;
}

function FakeCardFields({ disabled }: { disabled?: boolean }) {
  const context = useContext(Context);
  if (!context) throw new Error("<CardFields> must be used inside <CardFieldsProvider>");
  const { card, setCard, errors, shown } = context;
  const error = (name: keyof FakeCard) => (shown && errors[name] ? [{ message: errors[name] }] : []);

  return (
    <FieldGroup className="gap-4">
      <Field data-invalid={error("number").length > 0}>
        <FieldLabel htmlFor="card-number">Card number</FieldLabel>
        <Input
          id="card-number"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="1234 1234 1234 1234"
          value={card.number}
          disabled={disabled}
          aria-invalid={error("number").length > 0}
          onChange={(event) =>
            setCard({ ...card, number: event.target.value.replace(/[^\d ]/g, "").slice(0, 23) })
          }
        />
        <FieldDescription>Test mode: 4242 4242 4242 4242 works, 4000 0000 0000 0002 is declined.</FieldDescription>
        <FieldError errors={error("number")} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={error("expiry").length > 0}>
          <FieldLabel htmlFor="card-expiry">Expiry</FieldLabel>
          <Input
            id="card-expiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            value={card.expiry}
            disabled={disabled}
            aria-invalid={error("expiry").length > 0}
            onChange={(event) => setCard({ ...card, expiry: event.target.value.slice(0, 7) })}
          />
          <FieldError errors={error("expiry")} />
        </Field>
        <Field data-invalid={error("cvc").length > 0}>
          <FieldLabel htmlFor="card-cvc">CVC</FieldLabel>
          <Input
            id="card-cvc"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            value={card.cvc}
            disabled={disabled}
            aria-invalid={error("cvc").length > 0}
            onChange={(event) => setCard({ ...card, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) })}
          />
          <FieldError errors={error("cvc")} />
        </Field>
      </div>
    </FieldGroup>
  );
}
