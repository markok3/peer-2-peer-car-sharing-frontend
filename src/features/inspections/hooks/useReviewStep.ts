"use client";

import { useState } from "react";
import type { WizardStepId } from "../models/WizardStep";
import type { InspectionWizardModel } from "./useInspectionWizard";

const stepOfMissing = (missing: string): WizardStepId => {
  if (missing.startsWith("dashboard")) return "dashboard";
  if (missing.startsWith("damage")) return "damage";
  if (missing.includes("seats") || missing === "trunk") return "interior";
  return "exterior";
};

/** Review: what is still missing, and finishing (complete the inspection, then start or end the trip). */
export function useReviewStep(wizard: InspectionWizardModel, onFinished: () => Promise<unknown>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const missing = wizard.inspection?.missing ?? [];

  return {
    busy,
    missing,
    errorMessage: error ?? wizard.errorMessage,
    goToFirstMissing: () => missing.length > 0 && wizard.goTo(stepOfMissing(missing[0])),
    finish: async () => {
      setBusy(true);
      setError(null);
      try {
        await wizard.finish(onFinished);
      } catch (cause) {
        setError((cause as { message?: string })?.message ?? "That did not work. Try again.");
      } finally {
        setBusy(false);
      }
    },
  };
}
