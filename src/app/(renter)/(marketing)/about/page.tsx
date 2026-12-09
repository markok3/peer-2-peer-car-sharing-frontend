import type { Metadata } from "next";
import Link from "next/link";
import { Handshake, Leaf, MapPinned, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  HOST_SHARE_PERCENT,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "About us",
  description: `${siteConfig.name} is peer-to-peer car sharing for ${serviceArea.country}.`,
};

const values: IconItem[] = [
  {
    icon: Handshake,
    title: "Trust both ways",
    description: "Renters and hosts review each other, and both are verified. Good trips build reputations on both sides.",
  },
  {
    icon: Scale,
    title: "Fair when it goes wrong",
    description: "Photos at both ends, clear claim deadlines and a team that decides disputes on the evidence, not on who shouts loudest.",
  },
  {
    icon: Sparkles,
    title: "Simple, honest prices",
    description: `Renters see the total before they pay. Hosts keep ${HOST_SHARE_PERCENT}% and see every fee in their earnings.`,
  },
  {
    icon: Leaf,
    title: "Fewer idle cars",
    description: "Most cars stand still most of the day. Sharing the ones we already have beats building more.",
  },
  {
    icon: MapPinned,
    title: "Local first",
    description: `Built for ${serviceArea.country}: its cities, its two airports, its roads and the people who drive them.`,
  },
  {
    icon: ShieldCheck,
    title: "Safety over growth",
    description: "We would rather turn a booking away than let an unverified driver behind the wheel.",
  },
];

export default function AboutPage() {
  const cityCount = serviceArea.cities.length;
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow={`About ${siteConfig.name}`}
          title="The car you need is probably parked down the street"
          description={`${siteConfig.name} is a car sharing marketplace for ${serviceArea.country}. We connect people who need a car for a day, a weekend or a month with neighbours whose cars would otherwise sit unused.`}
          image="https://images.unsplash.com/photo-1597858520171-563a8e8b9925?auto=format&fit=crop&w=2000&q=80"
        />
      }
    >
      <section aria-labelledby="story-heading" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="flex max-w-2xl flex-col gap-4 text-body-lg">
          <h2 id="story-heading" className="text-h2">
            Why we started
          </h2>
          <p>
            Renting a car usually means a counter, a queue and a car &quot;or similar&quot;. Meanwhile, thousands of good
            cars spend their days parked outside homes and offices, costing their owners money.
          </p>
          <p>
            {siteConfig.name} puts the two together. Hosts list their cars and decide when, where and for how much they
            are shared. Renters pick the exact car they want, near them or delivered, and book it in minutes.
          </p>
          <p className="text-muted-foreground">
            We run everything in between: checking licences, taking payments, holding deposits, handling damage claims
            and answering when someone needs help.
          </p>
        </div>
        <Card className="self-start bg-secondary text-secondary-foreground">
          <CardContent className="flex flex-col gap-6">
            <div>
              <p className="text-display">{cityCount}</p>
              <p className="text-body text-secondary-foreground/80">cities and towns across {serviceArea.country}</p>
            </div>
            <div>
              <p className="text-display">{serviceArea.airports.length}</p>
              <p className="text-body text-secondary-foreground/80">
                airports with delivery: {serviceArea.airports.map((airport) => airport.code).join(" and ")}
              </p>
            </div>
            <div>
              <p className="text-display">{HOST_SHARE_PERCENT}%</p>
              <p className="text-body text-secondary-foreground/80">of every trip goes to the host</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <MarketingSection id="values" title="What we believe">
        <IconCardGrid items={values} />
      </MarketingSection>

      <CallToAction title="Come along for the ride" description="Find a car for your next trip, or meet the people building it.">
        <Button asChild size="lg">
          <Link href="/search">Find a car</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/team">Our team</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/careers">Careers</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
