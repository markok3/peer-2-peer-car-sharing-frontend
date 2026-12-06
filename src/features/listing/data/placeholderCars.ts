import type { CarCollection } from "../models/CarCollection";
import type { CarSummary } from "../models/CarSummary";

// Static placeholder data so the UI can be seen before the listing API exists.
// Photos are free Unsplash car photos (https://unsplash.com/license). They don't match the make and model.

const carPhotoPool = [
  "1525609004556-c46c7d6cf023",
  "1541348263662-e068662d82af",
  "1621252792374-2b79e3fcf295",
  "1494697536454-6f39e2cc972d",
  "1597858520171-563a8e8b9925",
  "1609386464913-4cbfa39de540",
  "1508974576580-36a2f92ad3bc",
  "1612544448445-b8232cff3b6c",
  "1663852408695-f57f4d75a536",
  "1732624696664-8c3ca4b3ee6e",
  "1658662160331-62f7e52e63de",
  "1614610767572-89b84742a2f8",
  "1541443131876-44b03de101c5",
  "1758612127988-51494dd9749f",
  "1441148345475-03a2e82f9719",
  "1765446925621-0b01dc8800d3",
  "1605034647645-441fa7574438",
  "1555652736-e92021d28a10",
  "1763695889516-ff969d420d32",
  "1523983519351-ab98a0abe560",
  "1769641156833-d5789dd62875",
  "1577696467903-bee9f5ee9fe9",
  "1583356322882-85559b472f56",
  "1618850918792-aeccf6c98152",
  "1573502689027-40aa4b192180",
  "1676288176903-a68732722cce",
  "1508974491678-7ec251d629fd",
];

export const unsplashPhoto = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

/** Four photos per car, taken from the pool in a fixed order. */
const photos = (index: number, count = 4) =>
  Array.from({ length: count }, (_, i) => unsplashPhoto(carPhotoPool[(index * 3 + i * 7) % carPhotoPool.length]));

type Seed = Omit<CarSummary, "photos" | "currency" | "mapPosition">;

const seeds: Seed[] = [
  { id: "c1", make: "Tesla", model: "Model 3", year: 2023, rating: 4.97, trips: 142, pricePerDay: 79, originalPricePerDay: 92, city: "Skopje", distanceKm: 2.1, vehicleType: "car", seats: 5, fuel: "electric", transmission: "automatic", allStarHost: true, deliveryAvailable: true, instantBook: true },
  { id: "c2", make: "Volkswagen", model: "Golf", year: 2021, rating: 4.89, trips: 87, pricePerDay: 38, city: "Skopje", distanceKm: 3.4, vehicleType: "car", seats: 5, fuel: "petrol", transmission: "manual", allStarHost: false, deliveryAvailable: false, instantBook: true },
  { id: "c3", make: "Toyota", model: "RAV4 Hybrid", year: 2022, rating: 4.95, trips: 203, pricePerDay: 64, city: "Ohrid", distanceKm: 1.2, vehicleType: "suv", seats: 5, fuel: "hybrid", transmission: "automatic", allStarHost: true, deliveryAvailable: true, instantBook: false },
  { id: "c4", make: "BMW", model: "3 Series", year: 2020, rating: 4.8, trips: 56, pricePerDay: 71, originalPricePerDay: 80, city: "Skopje", distanceKm: 5.8, vehicleType: "car", seats: 5, fuel: "diesel", transmission: "automatic", allStarHost: false, deliveryAvailable: true, instantBook: true },
  { id: "c5", make: "Dacia", model: "Duster", year: 2022, rating: 4.92, trips: 118, pricePerDay: 35, city: "Bitola", distanceKm: 0.8, vehicleType: "suv", seats: 5, fuel: "diesel", transmission: "manual", allStarHost: true, deliveryAvailable: false, instantBook: true },
  { id: "c6", make: "Mercedes-Benz", model: "V-Class", year: 2021, rating: 5.0, trips: 34, pricePerDay: 119, city: "Skopje", distanceKm: 7.5, vehicleType: "minivan", seats: 7, fuel: "diesel", transmission: "automatic", allStarHost: true, deliveryAvailable: true, instantBook: false },
  { id: "c7", make: "Škoda", model: "Octavia Combi", year: 2023, rating: 4.86, trips: 64, pricePerDay: 45, city: "Ohrid", distanceKm: 2.9, vehicleType: "car", seats: 5, fuel: "diesel", transmission: "automatic", allStarHost: false, deliveryAvailable: true, instantBook: true },
  { id: "c8", make: "Fiat", model: "500", year: 2019, rating: 4.74, trips: 211, pricePerDay: 27, originalPricePerDay: 31, city: "Skopje", distanceKm: 1.6, vehicleType: "car", seats: 4, fuel: "petrol", transmission: "manual", allStarHost: false, deliveryAvailable: false, instantBook: true },
  { id: "c9", make: "Ford", model: "Ranger", year: 2021, rating: 4.9, trips: 45, pricePerDay: 74, city: "Bitola", distanceKm: 4.3, vehicleType: "truck", seats: 5, fuel: "diesel", transmission: "automatic", allStarHost: false, deliveryAvailable: true, instantBook: false },
  { id: "c10", make: "Hyundai", model: "Ioniq 5", year: 2023, rating: 4.98, trips: 76, pricePerDay: 85, city: "Skopje", distanceKm: 3.0, vehicleType: "suv", seats: 5, fuel: "electric", transmission: "automatic", allStarHost: true, deliveryAvailable: true, instantBook: true },
  { id: "c11", make: "Mazda", model: "MX-5", year: 2020, rating: 4.96, trips: 29, pricePerDay: 69, city: "Ohrid", distanceKm: 3.7, vehicleType: "convertible", seats: 2, fuel: "petrol", transmission: "manual", allStarHost: true, deliveryAvailable: false, instantBook: true },
  { id: "c12", make: "Renault", model: "Trafic", year: 2020, rating: 4.7, trips: 52, pricePerDay: 58, city: "Skopje", distanceKm: 9.1, vehicleType: "van", seats: 9, fuel: "diesel", transmission: "manual", allStarHost: false, deliveryAvailable: true, instantBook: false },
  { id: "c13", make: "Kia", model: "Sportage", year: 2024, rating: null, trips: 0, pricePerDay: 59, city: "Skopje", distanceKm: 4.9, vehicleType: "suv", seats: 5, fuel: "hybrid", transmission: "automatic", allStarHost: false, deliveryAvailable: true, instantBook: true },
  { id: "c14", make: "Audi", model: "A4 Avant", year: 2021, rating: 4.88, trips: 97, pricePerDay: 76, city: "Bitola", distanceKm: 2.2, vehicleType: "car", seats: 5, fuel: "diesel", transmission: "automatic", allStarHost: true, deliveryAvailable: false, instantBook: true },
  { id: "c15", make: "Toyota", model: "Yaris", year: 2022, rating: 4.91, trips: 156, pricePerDay: 31, city: "Ohrid", distanceKm: 0.6, vehicleType: "car", seats: 5, fuel: "hybrid", transmission: "automatic", allStarHost: true, deliveryAvailable: true, instantBook: true },
  { id: "c16", make: "Volvo", model: "XC90", year: 2022, rating: 4.94, trips: 41, pricePerDay: 109, originalPricePerDay: 125, city: "Skopje", distanceKm: 6.4, vehicleType: "suv", seats: 7, fuel: "hybrid", transmission: "automatic", allStarHost: false, deliveryAvailable: true, instantBook: false },
];

/** Deterministic spread of pins over the placeholder map. */
const mapPosition = (index: number) => ({
  x: 8 + ((index * 37) % 84),
  y: 10 + ((index * 53) % 78),
});

export const placeholderCars: CarSummary[] = seeds.map((seed, index) => ({
  ...seed,
  // c13 is a new listing without photos, to show the placeholder.
  photos: seed.id === "c13" ? [] : photos(index),
  currency: "EUR",
  mapPosition: mapPosition(index),
}));

const byIds = (...ids: string[]) =>
  ids.map((id) => placeholderCars.find((car) => car.id === id)).filter((car): car is CarSummary => !!car);

export const placeholderCollections: CarCollection[] = [
  {
    id: "skp-airport",
    title: "Car rentals at Skopje (SKP) airport",
    categories: ["all", "airports"],
    priceUnit: "day",
    cars: byIds("c1", "c4", "c7", "c10", "c14", "c2", "c16"),
  },
  {
    id: "ohrid-suv",
    title: "SUV rentals in Ohrid",
    categories: ["all", "cities", "nearby"],
    priceUnit: "day",
    cars: byIds("c3", "c5", "c10", "c13", "c16", "c6"),
  },
  {
    id: "electric-skopje",
    title: "Electric and hybrid cars in Skopje",
    categories: ["all", "cities", "nearby"],
    priceUnit: "day",
    cars: byIds("c1", "c10", "c3", "c15", "c13", "c16"),
  },
  {
    id: "delivered",
    title: "Cars delivered to your door",
    categories: ["all", "delivered"],
    priceUnit: "day",
    cars: byIds("c4", "c6", "c9", "c12", "c7", "c15", "c1"),
  },
  {
    id: "monthly-bitola",
    title: "Monthly car rentals in Bitola",
    categories: ["all", "monthly"],
    priceUnit: "month",
    cars: byIds("c5", "c14", "c9", "c2", "c8", "c11"),
  },
  {
    id: "ohd-airport",
    title: "Affordable cars at Ohrid (OHD) airport",
    categories: ["all", "airports"],
    priceUnit: "day",
    cars: byIds("c15", "c8", "c2", "c5", "c11", "c7"),
  },
];
