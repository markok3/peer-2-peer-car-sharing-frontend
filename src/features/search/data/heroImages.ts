import type { CollectionCategory } from "@/features/listing";

// Free Unsplash photos (https://unsplash.com/license) behind the home page hero, one per category tab.

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`;

export type HeroSlide = {
  image: string;
  headline: string;
};

export const heroSlides: Record<CollectionCategory, HeroSlide> = {
  all: {
    image: unsplash("1537041373298-55dbb337e651"),
    headline: "Skip the rental counter. Drive a car from a local host.",
  },
  airports: {
    image: unsplash("1541348263662-e068662d82af"),
    headline: "Pick up at the airport and skip the counter.",
  },
  monthly: {
    image: unsplash("1494697536454-6f39e2cc972d"),
    headline: "Need a car for a month? Book one from a local host.",
  },
  nearby: {
    image: unsplash("1597858520171-563a8e8b9925"),
    headline: "Cars around the corner, ready when you are.",
  },
  delivered: {
    image: unsplash("1609386464913-4cbfa39de540"),
    headline: "Get the car delivered to your door.",
  },
  cities: {
    image: unsplash("1612544448445-b8232cff3b6c"),
    headline: "Explore the city in a car from a local host.",
  },
};
