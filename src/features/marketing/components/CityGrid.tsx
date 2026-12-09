import Link from "next/link";
import { ArrowRight, MapPin, Plane } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { searchPathFor, type ServiceAirport, type ServiceCity } from "@/config/serviceArea";

type CityGridProps = {
  cities: ServiceCity[];
  airports: ServiceAirport[];
};

/** The Locations page: a card per city with its region, a line about it, its airport and a link to its cars. */
export function CityGrid({ cities, airports }: CityGridProps) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cities.map((city) => {
        const airport = airports.find((item) => item.city === city.name);
        return (
          <li key={city.name} className="flex">
            <Card className="w-full gap-4">
              <CardHeader className="gap-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="neutral-soft">
                    <MapPin aria-hidden /> {city.region} region
                  </Badge>
                  {airport && (
                    <Badge variant="info-soft">
                      <Plane aria-hidden /> {airport.code}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-h4">{city.name}</CardTitle>
                <CardDescription className="text-body">{city.blurb}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Button asChild variant="link" className="px-0 has-[>svg]:px-0">
                  <Link href={searchPathFor(city.name)}>
                    Cars in {city.name} <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
