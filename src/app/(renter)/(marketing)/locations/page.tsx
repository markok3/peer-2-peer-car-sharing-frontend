import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lightbulb, Plane, Route, Siren, Snowflake, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { searchPathFor, serviceArea } from "@/config/serviceArea";
import {
  CityGrid,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: `Car rental in ${serviceArea.country}`,
  description: `Rent cars from local hosts in ${serviceArea.cities
    .slice(0, 5)
    .map((city) => city.name)
    .join(", ")} and across ${serviceArea.country}.`,
};

const drivingTips: IconItem[] = [
  {
    icon: Route,
    title: "Drive on the right",
    description: "Traffic keeps right and overtakes on the left, as in the rest of continental Europe.",
  },
  {
    icon: Lightbulb,
    title: "Lights on, day and night",
    description: "Dipped headlights are required at all times, in the city and on the open road.",
  },
  {
    icon: Ticket,
    title: "Motorway tolls",
    description: "Motorways have toll stations: pay by cash or card as you pass. Tolls during your trip are yours to pay.",
  },
  {
    icon: Snowflake,
    title: "Winter equipment",
    description: "From 15 November to 15 March cars need winter tyres, or chains on board. Ask your host what the car has if you are heading to the mountains.",
  },
  {
    icon: Siren,
    title: "Emergency: 112",
    description: "112 reaches police, ambulance and fire services. Then tell your host and us from the trip page.",
  },
];

export default function LocationsPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Locations"
          title={`Cars across ${serviceArea.country}`}
          description={`From Skopje to the shores of Lake Ohrid, book a car from a local host in ${serviceArea.cities.length} cities and towns, or have it waiting at the airport.`}
          image="https://images.unsplash.com/photo-1597858520171-563a8e8b9925?auto=format&fit=crop&w=2000&q=80"
        >
          <Button asChild size="lg">
            <Link href="/search">Search all cars</Link>
          </Button>
        </MarketingHero>
      }
    >
      <MarketingSection id="cities" title="Cities and towns" description="Pick a place to see the cars near it, including cars whose hosts deliver there.">
        <CityGrid cities={serviceArea.cities} airports={serviceArea.airports} />
      </MarketingSection>

      <MarketingSection id="airports" title="Airports" description="Many hosts hand over the car at the airport for a fee they set.">
        <ul className="grid gap-6 md:grid-cols-2">
          {serviceArea.airports.map((airport) => (
            <li key={airport.code} className="flex">
              <Card className="w-full">
                <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-4">
                  <div className="row-span-2 flex size-11 items-center justify-center rounded-full bg-info-soft text-info-soft-foreground">
                    <Plane className="size-5" aria-hidden />
                  </div>
                  <CardTitle className="text-h4">
                    {airport.name} ({airport.code})
                  </CardTitle>
                  <CardDescription className="text-body">Serves {airport.city} and the surrounding region</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button asChild variant="link" className="px-0 has-[>svg]:px-0">
                    <Link href={searchPathFor(airport.name)}>
                      Cars at {airport.code} <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      </MarketingSection>

      <MarketingSection id="driving" title={`Driving in ${serviceArea.country}`} description="A few things worth knowing before you set off.">
        <IconCardGrid items={drivingTips} />
      </MarketingSection>
    </MarketingPage>
  );
}
