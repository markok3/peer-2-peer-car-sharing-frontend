/** The screens of the inspection wizard, in order: the photo guide, the four backend steps, then a review. */
export type WizardStepId = "guide" | "exterior" | "interior" | "dashboard" | "damage" | "review";

export const wizardSteps: { id: WizardStepId; title: string }[] = [
  { id: "guide", title: "How to photograph" },
  { id: "exterior", title: "Outside" },
  { id: "interior", title: "Inside" },
  { id: "dashboard", title: "Dashboard" },
  { id: "damage", title: "Damage" },
  { id: "review", title: "Review" },
];
