"use client";

import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppDispatch } from "@/store/hooks";
import { damageSchema, type DamageInput } from "../schemas/damageSchema";
import { reportDamage } from "../store/inspectionsThunks";
import { useKnownDamage } from "./useKnownDamage";
import type { InspectionWizardModel } from "./useInspectionWizard";

const MAX_PHOTOS = 8;
const MAX_NEW = 8;

/**
 * Step "Damage": none found, or the car's known damage that is still there (ticked from its register) and/or new
 * damage, each with photos and an optional note.
 */
export function useDamageStep(wizard: InspectionWizardModel) {
  const dispatch = useAppDispatch();
  const inspection = wizard.inspection;
  const knownDamage = useKnownDamage(inspection?.listingId ?? null);
  const form = useForm<DamageInput>({
    resolver: zodResolver(damageSchema),
    defaultValues: {
      damageFound: inspection?.damageFound == null ? undefined : inspection.damageFound ? "yes" : "no",
      stillThereIds: inspection?.stillThereIds ?? [],
      newDamages: (inspection?.newDamages ?? []).map((damage) => ({
        imageIds: damage.imageIds,
        description: damage.description ?? "",
      })),
    },
  });
  const newDamages = useFieldArray({ control: form.control, name: "newDamages" });
  const [damageFound, stillThereIds, values] = useWatch({
    control: form.control,
    name: ["damageFound", "stillThereIds", "newDamages"],
  });

  const onSubmit = form.handleSubmit(async (input) => {
    const found = input.damageFound === "yes";
    try {
      await dispatch(
        reportDamage({
          bookingId: wizard.bookingId,
          stage: wizard.stage,
          damageFound: found,
          stillThereIds: found ? input.stillThereIds : [],
          newDamages: found
            ? input.newDamages.map((damage) => ({
                imageIds: damage.imageIds,
                description: damage.description === "" ? null : damage.description,
              }))
            : [],
        }),
      ).unwrap();
      wizard.goNext();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  const revalidate = { shouldValidate: form.formState.isSubmitted };

  /** Takes photos of the new damage at `index`; each is uploaded and added in turn. */
  const addPhotos = async (index: number, files: File[]) => {
    const room = MAX_PHOTOS - form.getValues(`newDamages.${index}.imageIds`).length;
    for (const file of files.slice(0, room)) {
      const imageId = await wizard.camera.uploadPhoto("DAMAGE", file);
      if (imageId) {
        form.setValue(
          `newDamages.${index}.imageIds`,
          [...form.getValues(`newDamages.${index}.imageIds`), imageId],
          revalidate,
        );
      }
    }
  };

  return {
    form,
    onSubmit,
    found: damageFound === "yes",
    /** The car's known damage, to tick; null while loading. */
    knownDamage,
    isStillThere: (damageId: string) => (stillThereIds ?? []).includes(damageId),
    toggleStillThere: (damageId: string, on: boolean) => {
      const current = form.getValues("stillThereIds");
      form.setValue(
        "stillThereIds",
        on ? [...current.filter((id) => id !== damageId), damageId] : current.filter((id) => id !== damageId),
        revalidate,
      );
    },
    newDamages: newDamages.fields.map((field, index) => ({
      key: field.id,
      index,
      photos: (values?.[index]?.imageIds ?? []).map((imageId) => ({ imageId, url: wizard.camera.urlOf(imageId) })),
      canAddPhotos: (values?.[index]?.imageIds.length ?? 0) < MAX_PHOTOS,
    })),
    canAddDamage: newDamages.fields.length < MAX_NEW,
    addDamage: () => newDamages.append({ imageIds: [], description: "" }),
    removeDamage: (index: number) => newDamages.remove(index),
    removePhoto: (index: number, imageId: string) =>
      form.setValue(
        `newDamages.${index}.imageIds`,
        form.getValues(`newDamages.${index}.imageIds`).filter((id) => id !== imageId),
        revalidate,
      ),
    uploading: wizard.camera.isBusy("DAMAGE"),
    addPhotos,
  };
}
