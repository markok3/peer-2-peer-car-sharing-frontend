/** The renter's categories for the car and host (Turo's), in form order. */
export const carCategories = [
  { name: "cleanliness", label: "Cleanliness", hint: "Was the car clean inside and out?" },
  { name: "maintenance", label: "Maintenance", hint: "Did everything work as it should?" },
  { name: "communication", label: "Communication", hint: "Did the host answer and keep you informed?" },
  { name: "convenience", label: "Convenience", hint: "Were pick-up and return easy?" },
  { name: "accuracy", label: "Accuracy", hint: "Was the car as the listing described it?" },
] as const;

/** The host's categories for the renter, in form order. */
export const renterCategories = [
  { name: "communication", label: "Communication", hint: "Did they keep in touch and answer?" },
  { name: "cleanliness", label: "Cleanliness", hint: "Did they return the car clean?" },
  { name: "rulesFollowed", label: "Rules followed", hint: "No smoking, fuel, distance, on time?" },
] as const;

export type CarCategory = (typeof carCategories)[number]["name"];
export type RenterCategory = (typeof renterCategories)[number]["name"];

const labels: Record<string, string> = Object.fromEntries(
  [...carCategories, ...renterCategories].map((category) => [category.name, category.label]),
);

/** The label of a category the backend names. */
export const categoryLabel = (name: string) => labels[name] ?? name;

/** The words under the stars (Turo-like). */
export const starWords = ["", "Terrible", "Poor", "Okay", "Good", "Great"] as const;

/** Reviews say "Trip in December 2026", never the exact days. */
export function tripMonth(isoDate: string) {
  const [year, month] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
}
