/**
 * The screens of the inspection wizard, in order: the photo guide, the four backend steps, where the car was left
 * (check-out of a delivered trip only), then a review.
 */
export type WizardStepId = "guide" | "exterior" | "interior" | "dashboard" | "damage" | "parking" | "review";

export const wizardSteps: { id: WizardStepId; title: string }[] = [
  { id: "guide", title: "How to photograph" },
  { id: "exterior", title: "Outside" },
  { id: "interior", title: "Inside" },
  { id: "dashboard", title: "Dashboard" },
  { id: "damage", title: "Damage" },
  { id: "parking", title: "Where you left it" },
  { id: "review", title: "Review" },
];

/** The wizard's screens for an inspection: "parking" only when it asks where the car was left. */
export const wizardStepsFor = (parkingSpotRequired: boolean) =>
  parkingSpotRequired ? wizardSteps : wizardSteps.filter((step) => step.id !== "parking");
