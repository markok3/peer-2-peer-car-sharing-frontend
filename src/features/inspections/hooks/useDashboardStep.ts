"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppDispatch } from "@/store/hooks";
import { dashboardSchema, type DashboardInput } from "../schemas/dashboardSchema";
import { recordDashboard } from "../store/inspectionsThunks";
import type { InspectionWizardModel } from "./useInspectionWizard";

/** Step "Dashboard": the dashboard photo, the odometer and the fuel level, saved together. */
export function useDashboardStep(wizard: InspectionWizardModel) {
  const dispatch = useAppDispatch();
  const inspection = wizard.inspection;
  const minimumKm = inspection?.odometerAtPickUpKm ?? null;
  const form = useForm<DashboardInput>({
    resolver: zodResolver(dashboardSchema(minimumKm)),
    defaultValues: {
      imageId: wizard.camera.photoIn("DASHBOARD")?.imageId ?? "",
      odometerKm: inspection?.odometerKm ?? undefined,
      fuelLevelEighths: inspection?.fuelLevelEighths ?? 4,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await dispatch(
        recordDashboard({ bookingId: wizard.bookingId, stage: wizard.stage, ...values }),
      ).unwrap();
      wizard.goNext();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  /** Takes the dashboard photo; it is saved with the readings. */
  const takePhoto = async (file: File) => {
    const imageId = await wizard.camera.uploadPhoto("DASHBOARD", file);
    if (imageId) {
      form.setValue("imageId", imageId, { shouldValidate: form.formState.isSubmitted });
    }
  };

  const imageId = useWatch({ control: form.control, name: "imageId" });

  return { form, onSubmit, takePhoto, minimumKm, imageId };
}
