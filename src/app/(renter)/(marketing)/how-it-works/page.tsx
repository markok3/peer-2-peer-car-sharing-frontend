import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CalendarCheck, Car, MessageCircle, Plane, ReceiptText, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { serviceArea } from "@/config/serviceArea";
import {
  CallToAction,
  ChecklistCard,
  FaqAccordion,
  HOST_SHARE_PERCENT,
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
  title: "How it works",
  description: `Book a car from a local host in ${serviceArea.country}, or share your own and earn from it.`,
};

const renterSteps: Step[] = [
  {
    title: "Find the right car",
    description:
      "Search by city, airport or address and dates. Filter by type, seats, gearbox and fuel, and see each car's real photos, rules and reviews.",
  },
  {
    title: "Book it",
    description:
      "Book instantly where the host allows it, or send a request that the host answers within 24 hours. Your licence is checked once, in a few minutes.",
  },
  {
    title: "Pick up and go",
    description:
      "Meet the host or have the car delivered. Take the check-in photos in the app, start the trip and drive. At the end, take the check-out photos and you are done.",
  },
];

const hostSteps: Step[] = [
  {
    title: "List your car",
    description:
      "Add photos, the pick-up spot, your daily price and the days it is free. It takes about as long as a coffee.",
  },
  {
    title: "Welcome renters",
    description:
      "Every renter has a checked driver's licence and a card on file. Accept requests or turn on instant booking, and agree the handover in Messages.",
  },
  {
    title: "Get paid",
    description: `You keep ${HOST_SHARE_PERCENT}% of each trip's price. Your share is released a few days after the trip and sent to your bank account.`,
  },
];

const reasons: IconItem[] = [
  {
    icon: Car,
    title: "The exact car you book",
    description: "No \"or similar\". The car in the photos is the car you drive, from city cars to seven-seaters and vans.",
  },
  {
    icon: Plane,
    title: "Delivered to you",
    description: `Many hosts bring the car to your address or to ${serviceArea.airports.map((airport) => airport.code).join(" and ")} for a fee they set.`,
  },
  {
    icon: Zap,
    title: "Instant booking",
    description: "Cars with the bolt are confirmed the moment you book. Others answer your request within 24 hours.",
  },
  {
    icon: ReceiptText,
    title: "One clear price",
    description: "The daily price, any delivery fee, the deposit and the kilometres included (with the fee per extra km) are shown before you pay. Nothing is added at the counter, because there isn't one.",
  },
  {
    icon: Star,
    title: "Honest reviews",
    description: "Only renters who completed a trip can review, and neither side sees the other's review until both have written.",
  },
  {
    icon: MessageCircle,
    title: "Talk to your host",
    description: "Chat in the app before and during the trip, with photos. Our support team is a message away too.",
  },
];

const needs = [
  "An account (free, and it takes a minute)",
  "A valid driver's licence, checked once in the app with a photo of the licence and a selfie",
  "A bank card in your name that supports secure online payments (3-D Secure)",
  "To meet the car's minimum age and years of driving, which each host sets (21 and one year unless the host says otherwise)",
];

const dayOf = [
  "Open the trip in the app: the pick-up spot, the host's instructions and directions are there.",
  "Walk around the car and take the check-in photos, the dashboard and the fuel level. Note any damage the car's register doesn't show yet.",
  "Start the trip. If the car asks for a deposit, it is held on your card from the day before.",
  "Return it on time, with the same fuel, then take the check-out photos and end the trip.",
];

const faqs: Faq[] = [
  {
    question: "Who owns the cars?",
    answer: `People and small businesses in ${serviceArea.country} who share their own cars. ${siteConfig.name} runs the booking, payments, verification and support; the host owns and maintains the car.`,
  },
  {
    question: "When am I charged?",
    answer:
      "We place a hold on your card when you book. It becomes a charge when the trip is confirmed: at once for instant booking, or when the host accepts your request. If the host declines or doesn't answer within 24 hours, the hold is released.",
  },
  {
    question: "Can I cancel?",
    answer:
      "Yes. Cancel up to 24 hours before pick-up, or within an hour of booking, and you get everything back. Later than that you get everything except the first day's price. If the host cancels, you always get everything back.",
  },
  {
    question: "What is the security deposit?",
    answer:
      "Some hosts ask for one. It is a hold on your card from the day before pick-up, not a charge, and it is let go 24 hours after you return the car unless the host reports damage in that time.",
  },
  {
    question: "What if something goes wrong on the road?",
    answer:
      "In an emergency call 112 first. For anything else, message your host or open \"Get help with this trip\" on the trip page and our support team will pick it up.",
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="How it works"
          title="Cars from people near you, booked in minutes"
          description={`${siteConfig.name} connects drivers who need a car with neighbours who have one standing still. Here is how renting and sharing work.`}
          image="https://images.unsplash.com/photo-1537041373298-55dbb337e651?auto=format&fit=crop&w=2000&q=80"
        >
          <Button asChild size="lg">
            <Link href="#renting">Renting a car</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"
          >
            <Link href="#hosting">Sharing your car</Link>
          </Button>
        </MarketingHero>
      }
    >
      <MarketingSection id="renting" eyebrow="For renters" title="Book a car in three steps">
        <NumberedSteps steps={renterSteps} />
      </MarketingSection>

      <MarketingSection id="why" title={`Why drivers choose ${siteConfig.name}`}>
        <IconCardGrid items={reasons} />
      </MarketingSection>

      <section aria-label="Before and during your trip" className="grid gap-6 lg:grid-cols-2">
        <ChecklistCard title="What you need to book" items={needs} />
        <ChecklistCard title="On the day" description="Pick-up and return happen in the app." items={dayOf} />
      </section>

      <MarketingSection
        id="hosting"
        eyebrow="For hosts"
        title="Share your car when you are not using it"
        description="You decide when it is available, what it costs and who drives it."
      >
        <NumberedSteps steps={hostSteps} />
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/list-your-car">Become a host</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/earnings-calculator">Estimate your earnings</Link>
          </Button>
        </div>
      </MarketingSection>

      <MarketingSection id="faq" title="Questions renters ask">
        <FaqAccordion faqs={faqs} />
      </MarketingSection>

      <CallToAction
        title="Ready when you are"
        description="Pick a city and your dates to see the cars available."
      >
        <Button asChild size="lg">
          <Link href="/search">
            <CalendarCheck /> Find a car
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/trust-and-safety">
            <BadgeCheck /> Trust &amp; safety
          </Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
