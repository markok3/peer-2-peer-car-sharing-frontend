import { searchPathFor, serviceArea } from "@/config/serviceArea";

export type BrowseLink = { label: string; href: string };

const toSearch = (label: string): BrowseLink => ({ label, href: "/search" });

// Static link lists for the "Browse" directory at the bottom of the home page. Cities and airports are the
// service area's (North Macedonia only) and open the search there.
export const browseDirectory: { id: string; label: string; links: BrowseLink[] }[] = [
  {
    id: "types",
    label: "Vehicle types",
    links: ["Cars", "SUVs", "Minivans", "Trucks", "Vans", "Convertibles", "Electric cars", "Hybrid cars", "Luxury cars", "Sports cars", "Classic cars", "7-seaters"].map(toSearch),
  },
  {
    id: "makes",
    label: "Makes",
    links: ["Audi", "BMW", "Dacia", "Fiat", "Ford", "Hyundai", "Kia", "Mazda", "Mercedes-Benz", "Renault", "Škoda", "Tesla", "Toyota", "Volkswagen", "Volvo"].map(toSearch),
  },
  {
    id: "cities",
    label: "Cities",
    links: serviceArea.cities.map((city) => ({ label: city.name, href: searchPathFor(city.name) })),
  },
  {
    id: "airports",
    label: "Airports",
    links: serviceArea.airports.map((airport) => ({ label: `${airport.city} (${airport.code})`, href: searchPathFor(airport.name) })),
  },
];

export const popularMakes = ["Audi", "BMW", "Dacia", "Fiat", "Ford", "Hyundai", "Kia", "Mazda", "Mercedes-Benz", "Renault", "Škoda", "Tesla", "Toyota", "Volkswagen", "Volvo"];

export const timeSlots = Array.from({ length: 48 }, (_, i) => {
  const hours = String(Math.floor(i / 2)).padStart(2, "0");
  return `${hours}:${i % 2 === 0 ? "00" : "30"}`;
});
