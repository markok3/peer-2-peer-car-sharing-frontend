/**
 * Where the app operates: North Macedonia only. Location lists (footer, Browse, the Locations page) come from here,
 * and place lookups (search "Where", addresses) are limited to `regionCode`.
 */

export type ServiceCity = {
  name: string;
  /** One of the country's eight statistical regions. */
  region: string;
  /** One line for the Locations page. */
  blurb: string;
  /** Shown first in short lists such as the footer. */
  featured?: boolean;
};

export type ServiceAirport = {
  name: string;
  code: string;
  city: string;
};

export type ServiceArea = {
  country: string;
  regionCode: string;
  cities: ServiceCity[];
  airports: ServiceAirport[];
};

export const serviceArea: ServiceArea = {
  country: "North Macedonia",
  /** ISO 3166-1 alpha-2, lower case: Nominatim's `countrycodes` and Google Places' `includedRegionCodes`. */
  regionCode: "mk",
  cities: [
    { name: "Skopje", region: "Skopje", featured: true, blurb: "The capital: the Old Bazaar, the riverside centre and Matka Canyon a short drive away." },
    { name: "Ohrid", region: "Southwestern", featured: true, blurb: "Lake Ohrid's old town, churches and beaches, with its own airport." },
    { name: "Bitola", region: "Pelagonia", featured: true, blurb: "Širok Sokak's cafés, Heraclea Lyncestis and Pelister National Park next door." },
    { name: "Struga", region: "Southwestern", featured: true, blurb: "Where the Black Drin leaves Lake Ohrid; quieter beaches and lakeside villages." },
    { name: "Tetovo", region: "Polog", featured: true, blurb: "At the foot of the Šar Mountains, on the way up to Popova Šapka." },
    { name: "Kumanovo", region: "Northeastern", blurb: "The northeast's largest town, close to the Kokino observatory." },
    { name: "Prilep", region: "Pelagonia", blurb: "Tobacco country under Markovi Kuli, with Treskavec monastery above the town." },
    { name: "Gostivar", region: "Polog", blurb: "The gateway to Mavrovo National Park and its lake." },
    { name: "Veles", region: "Vardar", blurb: "On the Vardar, halfway between Skopje and the south." },
    { name: "Štip", region: "Eastern", blurb: "Isar fortress and the hills of the east." },
    { name: "Strumica", region: "Southeastern", blurb: "The southeast's market town, near the Kolešino and Smolare waterfalls." },
    { name: "Kavadarci", region: "Vardar", blurb: "The heart of the Tikveš wine region." },
    { name: "Gevgelija", region: "Southeastern", blurb: "In the far south, with Lake Dojran under an hour away." },
    { name: "Kičevo", region: "Southwestern", blurb: "On the road between Gostivar and Ohrid, among forests and hills." },
    { name: "Kočani", region: "Eastern", blurb: "Rice fields, thermal springs and the road to the Osogovo Mountains." },
    { name: "Resen", region: "Pelagonia", blurb: "Orchards on the shore of Lake Prespa." },
  ],
  airports: [
    { name: "Skopje International Airport", code: "SKP", city: "Skopje" },
    { name: "Ohrid St. Paul the Apostle Airport", code: "OHD", city: "Ohrid" },
  ],
};

/** `/search` for a city or an airport; the search page looks the name up inside the service area. */
export function searchPathFor(place: string): string {
  return `/search?location=${encodeURIComponent(place)}`;
}
