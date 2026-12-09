import type { Metadata } from "next";
import Link from "next/link";
import { Code, Headset, HeartHandshake, Landmark, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  ChecklistCard,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Team",
  description: `The teams behind ${siteConfig.name} and how they work.`,
};

const teams: IconItem[] = [
  {
    icon: Headset,
    title: "Member support",
    description: "Answers every request in Messages, from a lost key to a late return, and keeps both sides informed until it is solved.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & safety",
    description: "Reviews reported accounts and cars, decides suspensions and appeals, and keeps our community standards up to date.",
  },
  {
    icon: Landmark,
    title: "Payments & risk",
    description: "Looks after holds, refunds, deposits, payouts and bank disputes, and decides damage claims the two sides can't settle.",
  },
  {
    icon: HeartHandshake,
    title: "Host success",
    description: "Helps new hosts list their first car and experienced hosts grow, with advice on pricing, photos and availability.",
  },
  {
    icon: Truck,
    title: "Local operations",
    description: "Knows the cities, the airports and the roads, and helps hosts set up delivery and handovers that work for renters.",
  },
  {
    icon: Code,
    title: "Product & engineering",
    description: "Designs and builds the website, the host portal and the systems behind them, and keeps them fast and secure.",
  },
];

const howWeWork = [
  "Every team spends time in support, so everyone hears from renters and hosts directly",
  "We write decisions down, so anyone can see why something works the way it does",
  "We ship small changes often and fix what we break quickly",
  "We protect people's data as if it were our own",
];

export default function TeamPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Team"
          title="The people behind every trip"
          description={`${siteConfig.name} is a small team of drivers, hosts, engineers and support people. Here is who does what.`}
        />
      }
    >
      <MarketingSection id="teams" title="Our teams">
        <IconCardGrid items={teams} />
      </MarketingSection>

      <section aria-label="How we work" className="grid gap-6 lg:grid-cols-2">
        <ChecklistCard title="How we work" items={howWeWork} />
        <ChecklistCard
          title="Talk to us"
          description="The quickest way to reach any team is a request from the help centre."
          items={[
            "Renters and hosts: send a request from the help centre or a trip page",
            "Journalists: see the press page",
            "Want to join us: see careers",
          ]}
        />
      </section>

      <CallToAction title="Want to build this with us?" description="We are always glad to hear from people who care about getting the details right.">
        <Button asChild size="lg">
          <Link href="/careers">See careers</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/press">Press</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
