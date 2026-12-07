"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useHostAccount } from "@/features/hosts";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { wizardSteps, type WizardStep, type WizardStepId } from "../models/WizardStep";
import { selectCurrentListing, selectListingError } from "../store/listingSelectors";
import { loadListing } from "../store/listingThunks";

export type WizardStepState = WizardStep & { done: boolean; number: number };

/**
 * Controller of "List your car": loads the listing and the host account, decides which steps are shown (hosts that
 * are already active skip the host steps, like on Turo), which are done, and where to resume: the first step not
 * done yet. The open step is kept in the URL (?step=), so a reload or a link opens the same step.
 */
export function useListingWizard(listingId: string) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const listing = useAppSelector(selectCurrentListing);
  const loadError = useAppSelector(selectListingError);
  const host = useHostAccount();
  const { load: loadHost } = host;
  const [hostWasActive, setHostWasActive] = useState<boolean | null>(null);

  useEffect(() => {
    dispatch(loadListing(listingId));
    loadHost()
      .then((account) => setHostWasActive(account.status === "ACTIVE"))
      .catch(() => setHostWasActive(false));
  }, [dispatch, listingId, loadHost]);

  const ready = listing?.id === listingId && host.account !== null && hostWasActive !== null;

  const steps: WizardStepState[] = useMemo(() => {
    const completed = new Set(listing?.completedSteps ?? []);
    const done = host.stepsDone;
    const hostStepDone: Record<string, boolean> = {
      "profile-photo": done.profilePhoto,
      "mobile-number": done.phoneNumber,
      "drivers-license": done.driverLicense,
      payout: done.payout,
    };
    return wizardSteps
      .filter((step) => !(hostWasActive && step.owner === "host"))
      .map((step, index) => ({
        ...step,
        number: index + 1,
        done:
          step.owner === "listing"
            ? completed.has(step.listingStep!)
            : step.owner === "host"
              ? hostStepDone[step.id]
              : listing?.status !== "IN_PROGRESS",
      }));
  }, [listing, host.stepsDone, hostWasActive]);

  const resumeStep = steps.find((step) => !step.done) ?? steps[steps.length - 1];
  const requested = searchParams.get("step") as WizardStepId | null;
  const current = steps.find((step) => step.id === requested) ?? resumeStep;
  const index = steps.findIndex((step) => step.id === current.id);

  const goTo = useCallback(
    (id: WizardStepId) => {
      router.replace(`${pathname}?step=${id}`, { scroll: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [router, pathname],
  );

  return {
    ready,
    loadError: ready ? null : loadError,
    listing,
    steps,
    current,
    progress: Math.round((steps.filter((step) => step.done).length / steps.length) * 100),
    eyebrow: `Step ${current.number} of ${steps.length}`,
    goTo,
    goNext: () => goTo(steps[Math.min(index + 1, steps.length - 1)].id),
    goBack: index > 0 ? () => goTo(steps[index - 1].id) : undefined,
  };
}
