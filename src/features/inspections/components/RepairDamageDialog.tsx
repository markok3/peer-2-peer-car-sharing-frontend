"use client";

import { Wrench } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useRepairDamageDialog } from "../hooks/useRepairDamageDialog";

type RepairDamageDialogProps = {
  onRepair: (note: string | null) => Promise<unknown>;
  disabled?: boolean;
};

/** The host marks a damage as repaired, with an optional note. It stays in the car's history. */
export function RepairDamageDialog({ onRepair, disabled }: RepairDamageDialogProps) {
  const dialog = useRepairDamageDialog(onRepair);
  return (
    <Dialog open={dialog.open} onOpenChange={dialog.setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}>
          <Wrench /> Mark as repaired
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form noValidate onSubmit={dialog.onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Mark this damage as repaired?</DialogTitle>
            <DialogDescription>
              Renters no longer see it as known damage. It stays in your car&apos;s history, so you can still look it
              up.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="note"
            control={dialog.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="repair-note">What was done (optional)</FieldLabel>
                <Textarea
                  id="repair-note"
                  rows={3}
                  placeholder="New rear bumper fitted."
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldDescription>Up to 500 characters.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={dialog.form.formState.isSubmitting}>
              {dialog.form.formState.isSubmitting && <Spinner />} Mark as repaired
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
