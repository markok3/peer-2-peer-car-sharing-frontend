import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Banknote,
  CalendarRange,
  Camera,
  Gauge,
  HandCoins,
  ShieldCheck,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { authRoutes } from "@/config/authRoutes";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  ChecklistCard,
  EARNINGS_RELEASE_DAYS,
  FaqAccordion,
  HOST_SHARE_PERCENT,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  NumberedSteps,
  PLATFORM_FEE_PERCENT,
  type Faq,
  type IconItem,
  type Step,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "List your car",
  description: `Share your car with verified renters in ${serviceArea.country} and keep ${HOST_SHARE_PERCENT}% of every trip.`,
};

const control: IconItem[] = [
  {
    icon: HandCoins,
    title: "Your price",
    description: "Set a daily price and change it whenever you like. Renters see it, and the total, before they book.",
  },
  {
    icon: CalendarRange,
    title: "Your calendar",
    description: "Open the days that suit you and block the rest. Set how much notice you need and the shortest and longest trip.",
  },
  {
    icon: Zap,
    title: "Instant or on request",
    description: "Let renters book instantly, or read each request and answer within 24 hours.",
  },
  {
    icon: Truck,
    title: "Delivery, if you want",
    description: `Bring the car to renters' addresses within a radius you choose, or to ${serviceArea.airports.map((airport) => airport.name).join(" or ")}, for fees you set.`,
  },
  {
    icon: Wallet,
    title: "A deposit, if you want",
    description: "Ask for a security deposit from €50 to €3,000. It is held on the renter's card during the trip.",
  },
  {
    icon: Gauge,
    title: "Your rules",
    description: "Minimum age and years of driving, kilometres a day and your fee per extra km, smoking and pets: renters see your rules before they book, and extra kilometres are charged to their card after the trip.",
  },
];

const steps: Step[] = [
  {
    title: "Create your host account",
    description: "Sign up as a host with your email. Host accounts are separate from renter accounts, so your car business stays on its own.",
  },
  {
    title: "List your car",
    description:
      "Tell us about the car, pin the pick-up spot, add photos and choose your availability. Add your profile photo, mobile number and payout account along the way.",
  },
  {
    title: "Accept trips and get paid",
    description: `Hand over the keys, and after the trip your ${HOST_SHARE_PERCENT}% is released within ${EARNINGS_RELEASE_DAYS} days and sent to your bank account.`,
  },
];

const requirements = [
  `A car registered in ${serviceArea.country}, with valid registration and compulsory motor insurance`,
  "No open safety recalls, and working lights, brakes and tyres",
  "Clear photos that match the car renters will get",
  "A mobile number we can verify with a text message",
  "A bank account for payouts, set up through our payment provider",
];

const protections: IconItem[] = [
  {
    icon: BadgeCheck,
    title: "Verified renters",
    description: "Every renter's driver's licence is checked before they can book, and you can read what other hosts wrote about them.",
  },
  {
    icon: Camera,
    title: "Photos at both ends",
    description: "Renters photograph the car, the dashboard and the fuel at pick-up and return, so the car's condition is on record.",
  },
  {
    icon: ShieldCheck,
    title: "Damage claims we follow up",
    description:
      "Report damage from the trip page within 72 hours of the return. If the renter doesn't pay within 7 days we charge their card, and if it is still unpaid after 30 days we pay you ourselves.",
  },
];

const faqs: Faq[] = [
  {
    question: "How much does it cost to list?",
    answer: `Nothing. Listing is free; we keep ${PLATFORM_FEE_PERCENT}% of each trip's price when a trip happens. Damage claims you are paid are fee-free.`,
  },
  {
    question: "When do I get paid?",
    answer: `Your share of a trip is released ${EARNINGS_RELEASE_DAYS} days after the trip ends, which leaves time to report damage or settle a dispute. It is then sent to the bank account you set up, usually within a few working days.`,
  },
  {
    question: "Do I need special insurance?",
    answer:
      "Your car must keep its compulsory motor insurance. Read the Insurance & protection page for what that covers, how deposits and damage claims work, and what to check with your insurer.",
  },
  {
    question: "Can I share more than one car?",
    answer: "Yes. Each car has its own listing, calendar, price, delivery and deposit settings, all in one host portal.",
  },
  {
    question: "What if I need my car back?",
    answer:
      "Block the days on your calendar. If a trip is already booked you can cancel it before pick-up; the renter gets everything back and is told why, so do it only when you must.",
  },
];

export default function ListYourCarPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Become a host"
          title="Your car could be earning while it is parked"
          description={`Share it with verified drivers on ${siteConfig.name}. You set the price and the days, we handle payments, verification and support.`}
          image="https://images.unsplash.com/photo-1541348263662-e068662d82af?auto=format&fit=crop&w=2000&q=80"
          aside={
            <Card className="text-card-foreground">
              <CardHeader>
                <CardDescription className="text-label">A weekend car at €35 a day</CardDescription>
                <CardTitle className="text-h2 text-primary">≈ €224 a month</CardTitle>
                <CardDescription className="text-body">
                  8 booked days, after our {PLATFORM_FEE_PERCENT}% fee. Try your own numbers.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/earnings-calculator">
                    <Banknote /> Earnings calculator
                  </Link>
                </Button>
              </CardContent>
              <CardFooter className="text-body-sm text-muted-foreground">An example, not a promise.</CardFooter>
            </Card>
          }
        >
          <Button asChild size="lg">
            {/* Route handler that starts the host sign-up: a plain link, never prefetched. */}
            <a href={authRoutes.host.signup}>Start listing</a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"
          >
            <a href={authRoutes.host.login}>I already host</a>
          </Button>
        </MarketingHero>
      }
    >
      <MarketingSection id="control" title="You stay in control" description="Hosting fits around your life, not the other way round.">
        <IconCardGrid items={control} />
      </MarketingSection>

      <MarketingSection id="how" title="From sign-up to first trip">
        <NumberedSteps steps={steps} />
      </MarketingSection>

      <MarketingSection id="protection" eyebrow="Protection" title="Looked after on every trip">
        <IconCardGrid items={protections} />
        <Button asChild variant="link" className="w-fit px-0">
          <Link href="/insurance-and-protection">How insurance and protection work</Link>
        </Button>
      </MarketingSection>

      <section aria-label="Requirements and questions" className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <ChecklistCard
          title="What you need to list"
          description="Every host agrees to our safety and quality standards."
          items={requirements}
        />
        <div className="flex flex-col gap-4">
          <h2 className="text-h3">Questions hosts ask</h2>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      <CallToAction title="List your car today" description="It's free to list, and you can pause your car whenever you want.">
        <Button asChild size="lg">
          <a href={authRoutes.host.signup}>Start listing</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/host-tools">See the host tools</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
