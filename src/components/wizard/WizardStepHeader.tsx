type WizardStepHeaderProps = {
  /** Small label above the title, for example "Step 3 of 12". */
  eyebrow?: string;
  title: string;
  description?: string;
};

/** Title block of a step of a multi-step flow. */
export function WizardStepHeader({ eyebrow, title, description }: WizardStepHeaderProps) {
  return (
    <header className="space-y-2">
      {eyebrow && <p className="text-label text-primary">{eyebrow}</p>}
      <h1 className="text-h2">{title}</h1>
      {description && <p className="max-w-prose text-muted-foreground">{description}</p>}
    </header>
  );
}
