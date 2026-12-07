"use client";

import { Controller } from "react-hook-form";
import { Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAddCard } from "../hooks/useAddCard";
import { CardFields, CardFieldsProvider } from "../provider/CardFields";

/** "Add a card" for renters: our name field plus the payment provider's card fields, in our own dialog. */
export function AddCardDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a card</DialogTitle>
          <DialogDescription>Credit or debit card. We charge it when a host confirms your trip.</DialogDescription>
        </DialogHeader>
        <CardFieldsProvider>
          <AddCardForm onAdded={() => onOpenChange(false)} />
        </CardFieldsProvider>
      </DialogContent>
    </Dialog>
  );
}

function AddCardForm({ onAdded }: { onAdded: () => void }) {
  const card = useAddCard(onAdded);
  return (
    <form noValidate onSubmit={card.onSubmit} className="flex flex-col gap-6">
      <FieldGroup className="gap-4">
        <Controller
          name="holderName"
          control={card.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="card-holder">Name on card</FieldLabel>
              <Input
                {...field}
                id="card-holder"
                autoComplete="cc-name"
                disabled={card.busy || card.retrying}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <CardFields disabled={card.busy || card.retrying} />
      </FieldGroup>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" />
        Your card number goes straight to our secure payment partner. We never see or store it.
      </p>
      {card.error && (
        <Alert variant="error">
          <AlertDescription>{card.error}</AlertDescription>
        </Alert>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={card.busy}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={card.busy}>
          {card.busy && <Spinner />}
          {card.retrying ? "Try saving again" : "Save card"}
        </Button>
      </DialogFooter>
    </form>
  );
}
