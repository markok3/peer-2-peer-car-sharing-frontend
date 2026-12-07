import type { InspectionWizardModel } from "../hooks/useInspectionWizard";

/** What every screen of the inspection wizard gets. */
export type InspectionStepProps = {
  wizard: InspectionWizardModel;
  /** "Step 2 of 6". */
  eyebrow: string;
};
