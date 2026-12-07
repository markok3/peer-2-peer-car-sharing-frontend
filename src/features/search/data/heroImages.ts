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
  suv: {
    image: unsplash("1597858520171-563a8e8b9925"),
    headline: "Room for the bags, the bikes and the mountain roads.",
  },
  electric: {
    image: unsplash("1541348263662-e068662d82af"),
    headline: "Go electric for a day. Charge up and drive quietly.",
  },
  family: {
    image: unsplash("1494697536454-6f39e2cc972d"),
    headline: "Seven seats for the whole family and everything they pack.",
  },
};
