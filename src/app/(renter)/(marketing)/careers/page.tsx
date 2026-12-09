import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, Car, GraduationCap, HeartPulse, Laptop, Palmtree, Rocket, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import {
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Careers",
  description: `Work at ${siteConfig.name} and help people in ${serviceArea.country} share the cars they already have.`,
};

const why: IconItem[] = [
  {
    icon: Rocket,
    title: "Real ownership",
    description: "Small teams own whole parts of the product, from the first sketch to the support requests after launch.",
  },
  {
    icon: Users,
    title: "Close to our members",
    description: "You will talk to renters and hosts every week. Their problems are the roadmap.",
  },
  {
    icon: GraduationCap,
    title: "Room to grow",
    description: "A yearly learning budget, time for courses and conferences, and colleagues who like to teach.",
  },
];

const benefits: IconItem[] = [
  {
    icon: Laptop,
    title: "Hybrid work",
    description: "Work from home most days and meet in person when it helps.",
  },
  {
    icon: HeartPulse,
    title: "Private health insurance",
    description: "Cover for you from your first month.",
  },
  {
    icon: Palmtree,
    title: "Time off",
    description: "Generous annual leave on top of public holidays, and a day off for your birthday.",
  },
  {
    icon: Car,
    title: "Trip credit",
    description: `Credit every year to book cars on ${siteConfig.name}, because you should know the product as a renter too.`,
  },
];

export default function CareersPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Careers"
          title="Help people share the cars they already have"
          description={`We are building the car sharing marketplace for ${serviceArea.country}. If you care about trust, good design and getting the details right, we would like to meet you.`}
        />
      }
    >
      <MarketingSection id="why" title={`Why ${siteConfig.name}`}>
        <IconCardGrid items={why} />
      </MarketingSection>

      <MarketingSection id="benefits" title="Benefits">
        <IconCardGrid items={benefits} columns={4} />
      </MarketingSection>

      <MarketingSection id="roles" title="Open roles">
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseBusiness />
            </EmptyMedia>
            <EmptyTitle>No open roles right now</EmptyTitle>
            <EmptyDescription>
              New roles are posted here first. If you think you could help anyway, tell us about yourself and what you
              would like to work on.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild variant="outline">
              <Link href="/help#contact">Send an open application</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </MarketingSection>
    </MarketingPage>
  );
}
