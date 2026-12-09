import type { Metadata } from "next";
import Link from "next/link";
import { Car, CarFront, CreditCard, Siren, Scale, UserRound, Wallet, CalendarDays } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { env } from "@/config/env";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  EARNINGS_RELEASE_DAYS,
  FaqAccordion,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  PLATFORM_FEE_PERCENT,
  type Faq,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Help centre",
  description: `Answers about booking, trips, payments, damage and hosting on ${siteConfig.name}.`,
};

type HelpTopic = {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  faqs: Faq[];
};

const renterTopics: HelpTopic[] = [
  {
    id: "renter-booking",
    icon: CalendarDays,
    title: "Booking and trips",
    description: "Requests, instant booking, pick-up and returning early.",
    faqs: [
      {
        question: "What is the difference between instant booking and a request?",
        answer:
          "Cars with instant booking are confirmed the moment you pay. For the others you send a request; the host has 24 hours to answer (or until the pick-up day starts, if that is sooner), and the request expires if they don't.",
      },
      {
        question: "How do I get the car?",
        answer:
          "Once the trip is confirmed, the trip page shows the exact pick-up spot, the host's instructions and directions. If you chose delivery, it shows the address or airport and how the handover works.",
      },
      {
        question: "Can I return the car early?",
        answer:
          "Yes. During the trip, ask for an earlier return day from the trip page. If the host accepts, they can also give back money for the full days you don't use.",
      },
      {
        question: "Why do I need to take photos at pick-up and return?",
        answer:
          "The check-in and check-out photos record the car's condition, the fuel and the kilometres. They protect you if there is ever a question about damage, and the odometer readings decide any extra kilometres charge.",
      },
    ],
  },
  {
    id: "renter-payments",
    icon: CreditCard,
    title: "Payments and refunds",
    description: "Holds, charges, cancellations and deposits.",
    faqs: [
      {
        question: "When is my card charged?",
        answer:
          "We hold the trip price on your card when you book and charge it when the trip is confirmed. If the host declines or the request expires, the hold is released; your bank may take a few days to show it.",
      },
      {
        question: "What do I get back if I cancel?",
        answer:
          "Everything, if you cancel at least 24 hours before pick-up or within an hour of booking. After that, everything except the first day's price. If the host cancels, you get everything back.",
      },
      {
        question: "How does the security deposit work?",
        answer:
          "If the car has one, you hold it with a saved card from the day before pick-up; the trip can't start until it is held. It is let go 24 hours after the return unless the host reports damage, in which case it can pay towards the claim.",
      },
      {
        question: "Which cards can I use?",
        answer:
          "Debit and credit cards in your name that support 3-D Secure. Add them under Account → Payments or at checkout. Card numbers go straight to our payment provider; we never see or store them.",
      },
    ],
  },
  {
    id: "renter-damage",
    icon: Scale,
    title: "Damage and claims",
    description: "What happens if the host reports damage.",
    faqs: [
      {
        question: "The host says I damaged the car. What now?",
        answer:
          "You'll find the claim in the Resolution centre with the host's photos and the amount. You have 48 hours to accept it or to dispute it with your side and your own photos. Disputed and unanswered claims are decided by our team.",
      },
      {
        question: "What if I don't pay an accepted claim?",
        answer:
          "Pay within 7 days from the Resolution centre. After that the card you booked with may be charged, as you agreed at checkout, and you can't book again until the claim is paid.",
      },
      {
        question: "The car had damage before my trip.",
        answer:
          "The car page lists the damage the host already knows about. At check-in, tick what is still there and add anything new with photos, so it is on record before you drive.",
      },
    ],
  },
  {
    id: "renter-account",
    icon: UserRound,
    title: "Account and verification",
    description: "Your licence check, login and email.",
    faqs: [
      {
        question: "How is my driver's licence checked?",
        answer:
          "Under Account → Driver's licence you take a photo of your licence and a selfie with our verification partner. Most checks finish in a few minutes, and you only do it once (again when the licence expires).",
      },
      {
        question: "Can I use the same login to host?",
        answer:
          "No. Renting and hosting are separate accounts with separate logins, so you can use a different email for your hosting.",
      },
      {
        question: "My account is suspended. Can I appeal?",
        answer:
          "Yes. The notice at the top of the site explains why and links to the appeal form. Our team answers in Messages.",
      },
    ],
  },
];

const hostTopics: HelpTopic[] = [
  {
    id: "host-listing",
    icon: CarFront,
    title: "Listing your car",
    description: "Setting up, photos, availability and pausing.",
    faqs: [
      {
        question: "Can I save my listing and finish it later?",
        answer: "Yes. Every step is saved as you go; open My cars and choose Continue setup.",
      },
      {
        question: "How do I take a break from hosting?",
        answer:
          "Pause the car in My cars. It disappears from search, and trips already booked stay as they are. Resume it whenever you are ready.",
      },
      {
        question: "Our team removed my car. Why?",
        answer:
          "My cars shows the reason. If you've fixed it, or think we got it wrong, choose \"Ask us to look again\" and we'll review it.",
      },
    ],
  },
  {
    id: "host-trips",
    icon: Car,
    title: "Trips and calendar",
    description: "Requests, blocking days and cancelling.",
    faqs: [
      {
        question: "How long do I have to answer a request?",
        answer:
          "24 hours, or until the pick-up day starts if that is sooner. Accepting a request declines the other requests for the same days.",
      },
      {
        question: "How do I block days?",
        answer:
          "Open Calendar, pick the car, select the days and block them. Days a confirmed trip holds can't be blocked; the calendar shows the trip and lets you cancel it if you must.",
      },
      {
        question: "What happens if I cancel a booked trip?",
        answer:
          "The renter gets everything back and is told the reason you chose. Cancel only when you have to: renters rely on your bookings.",
      },
    ],
  },
  {
    id: "host-earnings",
    icon: Wallet,
    title: "Earnings and payouts",
    description: "Fees, releases and your bank account.",
    faqs: [
      {
        question: "How much do I keep?",
        answer: `You keep ${100 - PLATFORM_FEE_PERCENT}% of each trip's price; we keep ${PLATFORM_FEE_PERCENT}%. Damage claims paid to you carry no fee.`,
      },
      {
        question: "When is my money paid out?",
        answer: `Each trip's share is released ${EARNINGS_RELEASE_DAYS} days after the trip ends and then sent to your bank account. Settings → Payouts shows what is pending, available and paid out.`,
      },
      {
        question: "Why are my payouts paused?",
        answer:
          "Usually because your payout account needs attention or a renter's bank is reviewing a payment. Settings → Payouts says which, and what to do.",
      },
    ],
  },
  {
    id: "host-damage",
    icon: Scale,
    title: "Damage and claims",
    description: "Reporting damage and getting paid for it.",
    faqs: [
      {
        question: "How do I report damage?",
        answer:
          "From the trip page, within 72 hours after the return day ends. Describe the damage, add photos and the repair cost, and the renter is asked to accept or dispute it.",
      },
      {
        question: "What if the renter doesn't pay?",
        answer:
          "The deposit pays first, if there was one. Otherwise the renter has 7 days, then we charge their card. If the claim is still unpaid 30 days later, we pay you from our protection fund.",
      },
    ],
  },
];

function TopicGrid({ topics }: { topics: HelpTopic[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {topics.map(({ id, icon: Icon, title, description, faqs }) => (
        <Card key={id} id={id} className="scroll-mt-24">
          <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-4">
            <div className="row-span-2 flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
              <Icon className="size-5" aria-hidden />
            </div>
            <CardTitle className="text-h4">{title}</CardTitle>
            <CardDescription className="text-body">{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <FaqAccordion faqs={faqs} className="border-0 bg-transparent px-0" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function HelpPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Help centre"
          title="How can we help?"
          description="Find quick answers below, or send our support team a message. Requests and replies stay in your Messages, next to your trips."
        >
          <Button asChild size="lg">
            <Link href="#contact">Contact support</Link>
          </Button>
        </MarketingHero>
      }
    >
      <Alert variant="error">
        <Siren />
        <AlertTitle>In danger or in an accident? Call 112.</AlertTitle>
        <AlertDescription>
          112 reaches police, ambulance and fire services anywhere in {serviceArea.country}. Call them first, then let
          your host and us know from the trip page.
          {env.roadsidePhone && ` For a breakdown, call roadside help on ${env.roadsidePhone}.`}
        </AlertDescription>
      </Alert>

      <MarketingSection id="topics" title="Browse help topics">
        <Tabs defaultValue="renters">
          <TabsList className="w-full max-w-sm">
            <TabsTrigger value="renters">Renting</TabsTrigger>
            <TabsTrigger value="hosts">Hosting</TabsTrigger>
          </TabsList>
          <TabsContent value="renters" className="pt-6">
            <TopicGrid topics={renterTopics} />
          </TabsContent>
          <TabsContent value="hosts" className="pt-6">
            <TopicGrid topics={hostTopics} />
          </TabsContent>
        </Tabs>
      </MarketingSection>

      <div id="contact" className="scroll-mt-24">
        <CallToAction
          title="Still need help?"
          description="Log in and send us a request; attach the trip or car it is about. Our replies arrive in Messages."
        >
          <Button asChild size="lg">
            <Link href="/support/new" prefetch={false}>I&apos;m renting</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/host/support/new" prefetch={false}>I&apos;m hosting</Link>
          </Button>
        </CallToAction>
      </div>
    </MarketingPage>
  );
}
