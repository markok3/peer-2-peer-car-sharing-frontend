import type { Metadata } from "next";
import { Banknote, CalendarClock, Percent, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authRoutes } from "@/config/authRoutes";
import {
  CallToAction,
  EARNINGS_RELEASE_DAYS,
  EarningsCalculator,
  HOST_SHARE_PERCENT,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  PLATFORM_FEE_PERCENT,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Earnings calculator",
  description: "Estimate what your car could earn each month as a host.",
};

const howEarningsWork: IconItem[] = [
  {
    icon: Percent,
    title: `You keep ${HOST_SHARE_PERCENT}%`,
    description: `Our ${PLATFORM_FEE_PERCENT}% fee covers payments, verification, support and the protection fund. Listing is free.`,
  },
  {
    icon: Truck,
    title: "Delivery fees on top",
    description: "Fees you charge to bring the car to an address or an airport are added to the trip price.",
  },
  {
    icon: CalendarClock,
    title: `Released after ${EARNINGS_RELEASE_DAYS} days`,
    description: "Each trip's share is released a few days after the trip, which leaves time to report damage.",
  },
  {
    icon: Banknote,
    title: "Paid to your bank",
    description: "Released money goes to the bank account you set up with our payment provider. Settings → Payouts tracks every euro.",
  },
];

export default function EarningsCalculatorPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Earnings calculator"
          title="What could your car earn?"
          description="Enter a daily price and how many days a month it might be booked. The estimate updates as you type."
        />
      }
    >
      <EarningsCalculator />

      <MarketingSection id="how-earnings-work" title="How your earnings work">
        <IconCardGrid items={howEarningsWork} columns={4} />
      </MarketingSection>

      <CallToAction title="Like the numbers?" description="Create a host account and list your car. You can pause it at any time.">
        <Button asChild size="lg">
          <a href={authRoutes.host.signup}>Start listing</a>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
