"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useHostAccount, type OnboardingItem } from "@/features/hosts";
import { wizardSteps, type WizardStepId } from "../models/WizardStep";
import { safetyStepSchema, type SafetyStepInput } from "../schemas/listingStepSchemas";
import { useListingActions } from "./useListingActions";

const missingStep: Record<OnboardingItem, { step: WizardStepId; label: string }> = {
  PROFILE_PHOTO: { step: "profile-photo", label: "Profile photo" },
  PHONE_NUMBER: { step: "mobile-number", label: "Mobile number" },
  DRIVER_LICENSE: { step: "drivers-license", label: "Driver's license" },
  PAYOUT_ACCOUNT: { step: "payout", label: "Payout" },
  CONTRACTOR_AGREEMENT: { step: "safety", label: "Host agreement" },
};

/**
 * Step "Safety & quality standards": the host commits to the standards for this car and, if not done yet, accepts
 * the host (independent contractor) agreement of their account.
 */
export function useSafetyStep(onSaved: () => void) {
  const actions = useListingActions();
  const host = useHostAccount();
  const needsAgreement = host.account !== null && !host.stepsDone.agreement;
  const form = useForm<SafetyStepInput>({
    resolver: zodResolver(safetyStepSchema(needsAgreement)),
    defaultValues: { standardsAccepted: actions.listing?.safetyStandards != null, agreementAccepted: false },
  });
  return {
    form,
    needsAgreement,
    onSubmit: form.handleSubmit(async () => {
      try {
        await actions.acknowledgeSafety(actions.listing!.requiredSafetyStandardsVersion);
        if (needsAgreement) {
          await host.acceptAgreement(host.account!.requiredAgreementVersion);
        }
        onSaved();
      } catch {
        // shown by StepError
      }
    }),
    busy: actions.busy || host.busy,
    error: actions.error?.message ?? host.error?.message ?? null,
  };
}

/**
 * Step "Submit your listing": activates the host account first when it is still onboarding and complete, then
 * publishes. The listing goes live at once, or (if activation is still being processed) as soon as it is.
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useSubmitStep() {
  const actions = useListingActions();
  const host = useHostAccount();
  const completed = new Set(actions.listing?.completedSteps ?? []);
  const missingListingSteps = wizardSteps
    .filter((step) => step.owner === "listing" && !step.optional && !completed.has(step.listingStep!))
    .map((step) => ({ step: step.id, label: step.title }));
  const missingHostItems = (host.account?.missingForActivation ?? [])
    .map((item) => missingStep[item])
    .filter((item) => !missingListingSteps.some((missing) => missing.step === item.step));
  const missing = [...missingListingSteps, ...missingHostItems];
  const processingPhotos = (actions.listing?.photos ?? []).some((photo) => !photo.processed);
  return {
    listing: actions.listing,
    missing,
    processingPhotos,
    published: actions.listing?.status === "ACTIVE",
    waitingForHost: actions.listing?.status === "SUBMITTED",
    /** What a submitted listing still waits for, in the host's words. */
    waitingFor:
      host.account?.status === "ACTIVE"
        ? "Your host account is active; we are finishing the publication. Press Check again if it doesn't go live in a few seconds."
        : (host.account?.missingForActivation ?? []).length > 0
          ? `It goes live once your host account is activated. Still missing: ${(host.account?.missingForActivation ?? [])
              .map((item) => missingStep[item].label)
              .join(", ")}.`
          : "It goes live as soon as your host account is activated.",
    busy: actions.busy || host.busy,
    error: actions.error?.message ?? host.error?.message ?? null,
    /**
     * Activates the host account if needed, then publishes. Listing learns about the activation from an event a
     * moment later, so a listing that comes back SUBMITTED is published again a few times until it is live.
     */
    async submit() {
      if (host.account?.status === "ONBOARDING") {
        await host.activate();
      }
      let listing = actions.listing?.status === "SUBMITTED" ? actions.listing : await actions.publish();
      for (let attempt = 0; listing.status === "SUBMITTED" && attempt < 5; attempt++) {
        await sleep(1000);
        try {
          listing = await actions.publish();
        } catch {
          // Listing has not processed the activation yet: try again
        }
      }
      if (listing.status !== "SUBMITTED") actions.clearError();
      return listing;
    },
  };
}
