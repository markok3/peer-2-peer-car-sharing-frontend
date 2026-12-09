// Public API of the marketing feature: the information pages of the renter site (how it works, hosting, help,
// company, policies and legal pages) and their shared layout pieces. No backend module; content only.
export { CallToAction } from "./components/CallToAction";
export { ChecklistCard } from "./components/ChecklistCard";
export { CityGrid } from "./components/CityGrid";
export { EarningsCalculator } from "./components/EarningsCalculator";
export { FaqAccordion } from "./components/FaqAccordion";
export { IconCardGrid } from "./components/IconCardGrid";
export { LegalDocument } from "./components/LegalDocument";
export { MarketingHero } from "./components/MarketingHero";
export { MarketingPage } from "./components/MarketingPage";
export { MarketingSection } from "./components/MarketingSection";
export { NumberedSteps, type Step } from "./components/NumberedSteps";
export { EARNINGS_RELEASE_DAYS, HOST_SHARE_PERCENT, PLATFORM_FEE_PERCENT } from "./data/hostFees";
export type { Faq } from "./models/Faq";
export type { IconItem } from "./models/IconItem";
export type { LegalSection } from "./models/LegalSection";
