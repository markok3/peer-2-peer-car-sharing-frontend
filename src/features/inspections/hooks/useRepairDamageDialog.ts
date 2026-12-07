"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { repairDamageSchema, type RepairDamageInput } from "../schemas/repairDamageSchema";

/** The "Mark as repaired" dialog: an optional note, then the repair is saved and the dialog closes. */
export function useRepairDamageDialog(onRepair: (note: string | null) => Promise<unknown>) {
  const [open, setOpen] = useState(false);
  const form = useForm<RepairDamageInput>({
    resolver: zodResolver(repairDamageSchema),
    defaultValues: { note: "" },
  });

  const onSubmit = form.handleSubmit(async ({ note }) => {
    try {
      await onRepair(note === "" ? null : note);
      setOpen(false);
      form.reset();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return { open, setOpen, form, onSubmit };
}
