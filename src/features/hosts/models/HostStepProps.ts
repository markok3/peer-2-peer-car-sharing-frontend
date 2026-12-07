/** Props of a host step shown inside the "List your car" flow. */
export type HostStepProps = {
  /** Small label above the title, for example "Step 2 of 12". */
  eyebrow?: string;
  onBack?: () => void;
  /** Called once the step is saved. */
  onContinue: () => void;
};
