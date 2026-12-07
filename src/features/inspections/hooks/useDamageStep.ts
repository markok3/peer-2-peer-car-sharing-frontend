"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppDispatch } from "@/store/hooks";
import { damageSchema, type DamageInput } from "../schemas/damageSchema";
import { reportDamage } from "../store/inspectionsThunks";
import type { InspectionWizardModel } from "./useInspectionWizard";

const MAX_PHOTOS = 8;

/** Step "Damage": any damage found, with photos and an optional note, or none. */
export function useDamageStep(wizard: InspectionWizardModel) {
  const dispatch = useAppDispatch();
  const inspection = wizard.inspection;
  const form = useForm<DamageInput>({
    resolver: zodResolver(damageSchema),
    defaultValues: {
      damageFound: inspection?.damageFound == null ? undefined : inspection.damageFound ? "yes" : "no",
      imageIds: inspection?.photos.filter((photo) => photo.slot === "DAMAGE").map((photo) => photo.imageId) ?? [],
      description: inspection?.damageDescription ?? "",
    },
  });
  const [damageFound, imageIds] = useWatch({ control: form.control, name: ["damageFound", "imageIds"] });
  const found = damageFound === "yes";

  const onSubmit = form.handleSubmit(async (values) => {
    const damageFound = values.damageFound === "yes";
    try {
      await dispatch(
        reportDamage({
          bookingId: wizard.bookingId,
          stage: wizard.stage,
          damageFound,
          description: damageFound && values.description !== "" ? values.description : null,
          imageIds: damageFound ? values.imageIds : [],
        }),
      ).unwrap();
      wizard.goNext();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  const addPhotos = async (files: File[]) => {
    for (const file of files.slice(0, MAX_PHOTOS - form.getValues("imageIds").length)) {
      const imageId = await wizard.camera.uploadPhoto("DAMAGE", file);
      if (imageId) {
        form.setValue("imageIds", [...form.getValues("imageIds"), imageId], {
          shouldValidate: form.formState.isSubmitted,
        });
      }
    }
  };

  const removePhoto = (imageId: string) =>
    form.setValue(
      "imageIds",
      form.getValues("imageIds").filter((id) => id !== imageId),
      { shouldValidate: form.formState.isSubmitted },
    );

  return {
    form,
    onSubmit,
    found,
    photos: imageIds.map((imageId) => ({ imageId, url: wizard.camera.urlOf(imageId) })),
    canAddMore: imageIds.length < MAX_PHOTOS,
    uploading: wizard.camera.isBusy("DAMAGE"),
    addPhotos,
    removePhoto,
  };
}
