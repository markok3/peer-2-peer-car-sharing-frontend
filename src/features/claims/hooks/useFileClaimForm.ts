"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useImageUpload } from "@/features/media";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { claimPath } from "../models/ClaimSide";
import { fileClaimSchema, MAX_CLAIM_ITEMS, MAX_ITEM_PHOTOS, type FileClaimInput } from "../schemas/fileClaimSchema";
import { fileClaim } from "../store/claimsThunks";

const emptyItem = { description: "", estimate: "", damageIds: [], photoIds: [] };

/**
 * "Claim damage" for a trip: items with their estimate, the reported damage that shows each and the host's photos
 * (uploaded through Media as public images while the form is open). Filing sends the renter an email.
 */
export function useFileClaimForm(bookingId: string, damageToLink: string | null) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const upload = useImageUpload("PUBLIC");
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [rejected, setRejected] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<FileClaimInput>({
    resolver: zodResolver(fileClaimSchema),
    defaultValues: { items: [{ ...emptyItem, damageIds: damageToLink ? [damageToLink] : [] }] },
  });
  const items = useFieldArray({ control: form.control, name: "items" });
  const values = useWatch({ control: form.control, name: "items" });
  const revalidate = { shouldValidate: form.formState.isSubmitted };

  const addPhotos = async (index: number, files: File[]) => {
    const room = MAX_ITEM_PHOTOS - form.getValues(`items.${index}.photoIds`).length;
    setRejected(null);
    const uploaded = await upload.upload(files.slice(0, room));
    const ready = uploaded.filter((image) => image.status === "READY");
    if (ready.length < uploaded.length) {
      setRejected("Some files weren't readable images and were left out.");
    }
    setPreviews((current) => ({
      ...current,
      ...Object.fromEntries(ready.map((image) => [image.id, image.previewUrl])),
    }));
    form.setValue(
      `items.${index}.photoIds`,
      [...form.getValues(`items.${index}.photoIds`), ...ready.map((image) => image.id)],
      revalidate,
    );
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      const claim = await dispatch(fileClaim({ bookingId, input })).unwrap();
      toast.success("Claim sent. We emailed the renter to accept or dispute it.");
      router.push(claimPath("host", claim.id));
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "The claim wasn't sent. Try again.");
    }
  });

  const total = (values ?? []).reduce((sum, item) => sum + (Number(item?.estimate) || 0), 0);

  return {
    form,
    onSubmit,
    saving: form.formState.isSubmitting,
    errorMessage,
    items: items.fields.map((field, index) => ({
      key: field.id,
      index,
      photos: (values?.[index]?.photoIds ?? []).map((imageId) => ({ imageId, url: previews[imageId] ?? null })),
      canAddPhotos: (values?.[index]?.photoIds.length ?? 0) < MAX_ITEM_PHOTOS,
      isLinked: (damageId: string) => (values?.[index]?.damageIds ?? []).includes(damageId),
    })),
    total,
    canAddItem: items.fields.length < MAX_CLAIM_ITEMS,
    addItem: () => items.append({ ...emptyItem }),
    removeItem: (index: number) => items.remove(index),
    toggleDamage: (index: number, damageId: string, on: boolean) => {
      const current = form.getValues(`items.${index}.damageIds`);
      form.setValue(
        `items.${index}.damageIds`,
        on ? [...current.filter((id) => id !== damageId), damageId] : current.filter((id) => id !== damageId),
        revalidate,
      );
    },
    removePhoto: (index: number, imageId: string) =>
      form.setValue(
        `items.${index}.photoIds`,
        form.getValues(`items.${index}.photoIds`).filter((id) => id !== imageId),
        revalidate,
      ),
    addPhotos,
    uploading: upload.uploading,
    uploadError: upload.error ?? rejected,
  };
}
