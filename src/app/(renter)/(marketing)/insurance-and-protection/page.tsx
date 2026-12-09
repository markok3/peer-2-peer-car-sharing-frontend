import type { Metadata } from "next";
import Link from "next/link";
import { Camera, FileWarning, HandCoins, Info, Landmark, ShieldCheck, Undo2, Wallet } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  ChecklistCard,
  FaqAccordion,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  NumberedSteps,
  type Faq,
  type IconItem,
  type Step,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Insurance & protection",
  description: `What covers a car shared on ${siteConfig.name}, and how deposits and damage claims protect hosts and renters.`,
};

const hostProtection: IconItem[] = [
  {
    icon: Wallet,
    title: "Security deposit",
    description: "Ask for €50 to €3,000, held on the renter's card from the day before pick-up. It can pay towards a claim you file in time.",
  },
  {
    icon: HandCoins,
    title: "Claims we collect",
    description: "An agreed claim is due within 7 days. After that we charge the renter's card, and the renter can't book until it is paid.",
  },
  {
    icon: Landmark,
    title: "Protection fund",
    description: "If an agreed or approved claim is still unpaid 30 days later, we pay you from our protection fund and keep collecting from the renter.",
  },
];

const renterProtection: IconItem[] = [
  {
    icon: Camera,
    title: "Your photos count",
    description: "Check-in and check-out photos are saved with the trip and shared with both sides, so you aren't blamed for damage that was already there.",
  },
  {
    icon: FileWarning,
    title: "Known damage, listed",
    description: "Every car keeps a damage register. You see it on the car page and confirm it at check-in.",
  },
  {
    icon: Undo2,
    title: "Fair refunds",
    description: "Cancel up to 24 hours before pick-up for everything back. If the host cancels, you always get everything back.",
  },
];

const claimSteps: Step[] = [
  {
    title: "The host reports it",
    description: "Within 72 hours after the return day ends, with photos, a description and the repair cost. The deposit stays held meanwhile.",
  },
  {
    title: "The renter answers",
    description: "Within 48 hours the renter accepts the claim or disputes it with their own explanation and photos.",
  },
  {
    title: "We settle it",
    description: "An accepted claim is paid. A disputed or unanswered one goes to our team, who look at both sides and decide the amount.",
  },
];

const hostChecks = [
  `Keep the car's compulsory motor third-party liability insurance valid for as long as it is listed`,
  "Tell your insurer you share the car and check what your policy says about other drivers",
  "Keep the registration certificate and the insurance papers in the car",
  "Record existing damage in the car's register so renters can confirm it",
];

const faqs: Faq[] = [
  {
    question: `Is ${siteConfig.name} an insurance company?`,
    answer: `No. ${siteConfig.name} doesn't sell insurance. The car's own motor insurance covers damage to other people and their property, as the law in ${serviceArea.country} requires. Damage to the shared car itself is handled between host and renter through deposits and damage claims, with our team deciding when they disagree.`,
  },
  {
    question: "What if a third party is involved in an accident?",
    answer:
      "Call 112 if anyone is hurt, exchange details with the other driver and fill in the accident report form (the European accident statement) together if you can. Then tell the host and send us a request from the trip page.",
  },
  {
    question: "Does the deposit limit what a renter pays?",
    answer:
      "No. The deposit is paid towards a claim first; if the agreed or decided amount is higher, the renter owes the rest.",
  },
  {
    question: "What isn't covered?",
    answer:
      "Fuel, tolls, parking and traffic fines are the renter's. Wear and tear from normal use is the host's. Damage from breaking the car's rules or our standards (lending the car to someone else, for example) is the renter's in full.",
  },
];

export default function InsuranceAndProtectionPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Insurance & protection"
          title="Protection for hosts and renters on every trip"
          description="The car's insurance, a deposit if the host wants one, photos at both ends and damage claims that get paid."
        />
      }
    >
      <Alert variant="info">
        <Info />
        <AlertTitle>How insurance works on {siteConfig.name}</AlertTitle>
        <AlertDescription>
          Every car registered in {serviceArea.country} must carry compulsory motor third-party liability insurance, and
          every car listed here keeps it. It covers injury and damage to others. It doesn&apos;t cover the shared car
          itself: that is what deposits and damage claims below are for.
        </AlertDescription>
      </Alert>

      <MarketingSection id="hosts" eyebrow="For hosts" title="If your car comes back damaged">
        <IconCardGrid items={hostProtection} />
      </MarketingSection>

      <MarketingSection id="renters" eyebrow="For renters" title="Pay only for what you did">
        <IconCardGrid items={renterProtection} />
      </MarketingSection>

      <MarketingSection id="claims" title="How a damage claim works">
        <NumberedSteps steps={claimSteps} />
      </MarketingSection>

      <section aria-label="Insurance checklist and questions" className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <ChecklistCard title="Before you list" description="A short checklist for hosts." items={hostChecks} />
        <div className="flex flex-col gap-4">
          <h2 className="text-h3">Common questions</h2>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      <CallToAction title="Ready to share your car?" description="List it for free and set a deposit that suits you.">
        <Button asChild size="lg">
          <Link href="/list-your-car">
            <ShieldCheck /> List your car
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/policies#damage">Damage policy</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
