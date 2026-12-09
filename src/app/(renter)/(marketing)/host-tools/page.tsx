import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  Car,
  ChartLine,
  LayoutDashboard,
  MessageCircle,
  Scale,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authRoutes } from "@/config/authRoutes";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Host tools",
  description: `Everything a ${siteConfig.name} host uses to run their cars: calendar, trips, messages, earnings and more.`,
};

const runYourCars: IconItem[] = [
  {
    icon: LayoutDashboard,
    title: "Dashboard",
    description: "This month's earnings and trips, the week's pick-ups and returns, and the requests and messages waiting for you.",
    link: { href: "/host", label: "Open the dashboard" },
  },
  {
    icon: Car,
    title: "My cars",
    description: "Finish setting up a car, edit its details and photos, pause it or put it back in search.",
    link: { href: "/host/vehicles", label: "Open My cars" },
  },
  {
    icon: CalendarDays,
    title: "Calendar",
    description: "A month per car with trips, requests and blocked days. Pick days to block them, or jump to a trip.",
    link: { href: "/host/calendar", label: "Open the calendar" },
  },
  {
    icon: Truck,
    title: "Delivery and deposits",
    description: "Per car: deliver to addresses within a radius, to airports, and ask for a security deposit.",
    link: { href: "/host/vehicles", label: "Set them per car" },
  },
];

const workWithRenters: IconItem[] = [
  {
    icon: CalendarCheck,
    title: "Trips and requests",
    description: "Answer requests before they expire, see what is coming up and in progress, and look back at past trips.",
    link: { href: "/host/trips", label: "Open Trips" },
  },
  {
    icon: MessageCircle,
    title: "Messages",
    description: "One chat per renter, live, with photos. Support requests sit in the same inbox.",
    link: { href: "/host/messages", label: "Open Messages" },
  },
  {
    icon: Star,
    title: "Reviews",
    description: "Every review of your cars in one list, with a reply to each.",
    link: { href: "/host/reviews", label: "See your reviews" },
  },
  {
    icon: Scale,
    title: "Resolution centre",
    description: "File damage claims from a trip and follow each one until it is paid.",
    link: { href: "/host/resolution-centre", label: "Open the Resolution centre" },
  },
];

const growYourBusiness: IconItem[] = [
  {
    icon: Wallet,
    title: "Earnings",
    description: "Each trip's price, our fee and your share, with when it is released and paid out.",
    link: { href: "/host/earnings", label: "See your earnings" },
  },
  {
    icon: ChartLine,
    title: "Performance",
    description: "Earnings and how often your cars are booked over 3, 6 or 12 months, with your rating, response and acceptance rates.",
    link: { href: "/host/performance", label: "See your performance" },
  },
];

export default function HostToolsPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Host tools"
          title="Everything you need to run your cars"
          description="The host portal has its own login and works on your phone as well as your computer. Here is what is inside."
        >
          <Button asChild size="lg">
            <a href={authRoutes.host.login}>Log in as a host</a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"
          >
            <a href={authRoutes.host.signup}>Become a host</a>
          </Button>
        </MarketingHero>
      }
    >
      <MarketingSection id="cars" title="Run your cars">
        <IconCardGrid items={runYourCars} columns={4} />
      </MarketingSection>

      <MarketingSection id="renters" title="Work with renters">
        <IconCardGrid items={workWithRenters} columns={4} />
      </MarketingSection>

      <MarketingSection id="business" title="Grow your hosting">
        <IconCardGrid items={growYourBusiness} columns={2} />
      </MarketingSection>

      <CallToAction title="New to hosting?" description="See what your car could earn before you list it.">
        <Button asChild size="lg" variant="outline">
          <Link href="/earnings-calculator">Earnings calculator</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
