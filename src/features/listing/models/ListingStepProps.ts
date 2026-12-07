import type { WizardStepId } from "./WizardStep";

/** Props of a listing step inside "List your car". */
export type ListingStepProps = {
  eyebrow?: string;
  onBack?: () => void;
  /** Called once the step is saved. */
  onContinue: () => void;
  /** Opens another step (for example a step that is still missing). */
  onGoTo: (step: WizardStepId) => void;
};
