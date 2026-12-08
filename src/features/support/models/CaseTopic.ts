import type { SupportSide } from "./SupportSide";

/** What a support request is about (backend `CaseTopic`). Payouts and listing are for hosts only. */
export type CaseTopic =
  | "TRIP_PROBLEM"
  | "BOOKING"
  | "PAYMENTS"
  | "PAYOUTS"
  | "DAMAGE"
  | "ACCOUNT"
  | "LISTING"
  | "SAFETY"
  | "APPEAL"
  | "OTHER";

type TopicOption = { value: CaseTopic; label: string; hint: string; sides: readonly SupportSide[] };

const BOTH = ["renter", "host"] as const;

export const caseTopics: readonly TopicOption[] = [
  { value: "TRIP_PROBLEM", label: "A problem during a trip", hint: "The car won't start, a flat tyre, keys, a late handover", sides: BOTH },
  { value: "SAFETY", label: "Safety or an accident", hint: "An accident, a threat, anything that made you feel unsafe", sides: BOTH },
  { value: "BOOKING", label: "A booking", hint: "Changing, cancelling or a booking that looks wrong", sides: BOTH },
  { value: "DAMAGE", label: "Damage to the car", hint: "Damage found at check-in or check-out", sides: BOTH },
  { value: "PAYMENTS", label: "Payments and refunds", hint: "A charge, a hold or a refund", sides: BOTH },
  { value: "PAYOUTS", label: "Payouts", hint: "Your earnings and money sent to your bank", sides: ["host"] },
  { value: "LISTING", label: "Listing a car", hint: "Your car's page, photos, price or calendar", sides: ["host"] },
  { value: "ACCOUNT", label: "My account", hint: "Login, email, verification", sides: BOTH },
  { value: "OTHER", label: "Something else", hint: "Anything that doesn't fit above", sides: BOTH },
];

/** Topics the "Contact support" form offers; an appeal has its own page (/appeal, /host/appeal). */
export const topicsFor = (side: SupportSide) => caseTopics.filter((topic) => topic.sides.includes(side));

export const topicLabel = (topic: CaseTopic) =>
  topic === "APPEAL" ? "Appeal of a decision" : (caseTopics.find((option) => option.value === topic)?.label ?? topic);

/** Topics where someone may need help right now: the form shows the emergency notice first. */
export const isUrgentTopic = (topic: CaseTopic | undefined) => topic === "TRIP_PROBLEM" || topic === "SAFETY";
