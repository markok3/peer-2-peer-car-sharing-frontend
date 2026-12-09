import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import { HOST_SHARE_PERCENT, MarketingHero, MarketingPage, MarketingSection } from "@/features/marketing";

export const metadata: Metadata = {
  title: "Press",
  description: `News, facts and brand assets for journalists writing about ${siteConfig.name}.`,
};

const facts: { label: string; value: string }[] = [
  { label: "What it is", value: "Peer-to-peer car sharing marketplace" },
  { label: "Where", value: `${serviceArea.country}: ${serviceArea.cities.length} cities and towns` },
  { label: "Airports", value: serviceArea.airports.map((airport) => `${airport.name} (${airport.code})`).join(", ") },
  { label: "Who uses it", value: "Renters with a verified driver's licence, and hosts who share their own cars" },
  { label: "Business model", value: `Hosts keep ${HOST_SHARE_PERCENT}% of each trip; listing is free` },
];

const brandColours = [
  { name: "Midnight Pink", value: "#d746a4", className: "bg-brand" },
  { name: "Sky", value: "#0ea5e9", className: "bg-highlight" },
  { name: "Navy", value: "#1e1b4b", className: "bg-secondary" },
];

export default function PressPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Press"
          title={`${siteConfig.name} in the news`}
          description="Facts, a short description you can quote and our logo. For interviews and anything else, send our team a message."
        >
          <Button asChild size="lg">
            <Link href="/help#contact">Contact us</Link>
          </Button>
        </MarketingHero>
      }
    >
      <section aria-label="About the company" className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-h4">Fact sheet</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {facts.map((fact) => (
                  <TableRow key={fact.label}>
                    <TableHead scope="row" className="h-auto w-36 py-2 align-top text-muted-foreground">
                      {fact.label}
                    </TableHead>
                    <TableCell className="align-top whitespace-normal">{fact.value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-h4">About {siteConfig.name}</CardTitle>
            <CardDescription className="text-body">A description you are welcome to quote.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-body">
            <p>
              {siteConfig.name} is a peer-to-peer car sharing marketplace in {serviceArea.country}. Renters book cars
              from local hosts by the day, for pick-up nearby or delivery to an address or airport. Hosts list their own
              cars, set their prices and availability, and keep {HOST_SHARE_PERCENT}% of every trip.
            </p>
            <p>
              Every renter&apos;s driver&apos;s licence is verified before they can book. Payments, security deposits,
              damage claims and support all run through the platform, so both sides know what to expect.
            </p>
          </CardContent>
        </Card>
      </section>

      <MarketingSection id="brand" title="Brand" description="Please use the logo as it is, on a light or navy background.">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-h4">Logo</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex h-32 items-center justify-center rounded-lg border bg-background">
                <BrandLogo />
              </div>
              <div className="flex h-32 items-center justify-center rounded-lg bg-secondary">
                <BrandLogo tone="inverse" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-h4">Colours</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {brandColours.map((colour) => (
                <div key={colour.name} className="flex flex-col gap-2">
                  <div className={`h-20 rounded-lg border ${colour.className}`} />
                  <p className="text-label">{colour.name}</p>
                  <Badge variant="neutral-soft" className="w-fit font-mono">
                    {colour.value}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </MarketingSection>

      <MarketingSection id="news" title="News">
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Newspaper />
            </EmptyMedia>
            <EmptyTitle>No announcements yet</EmptyTitle>
            <EmptyDescription>Press releases will appear here, newest first.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </MarketingSection>
    </MarketingPage>
  );
}
