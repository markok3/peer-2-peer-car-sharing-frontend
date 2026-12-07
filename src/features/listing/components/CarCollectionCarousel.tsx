import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { CarCollection } from "../models/CarCollection";
import type { CarSummary } from "../models/CarSummary";
import { CarCard } from "./CarCard";

/** One home page row: title, "View all", arrows and a horizontally scrolling set of car cards. */
export function CarCollectionCarousel({
  collection,
  carAction,
}: {
  collection: CarCollection;
  /** What each card shows over its photo (the page puts the save button there). */
  carAction?: (car: CarSummary) => React.ReactNode;
}) {
  return (
    <section aria-labelledby={`collection-${collection.id}`}>
      <Carousel opts={{ align: "start", slidesToScroll: "auto" }}>
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 id={`collection-${collection.id}`} className="text-h4 sm:text-h3">
            {collection.title}
          </h2>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="link" className="hidden px-2 sm:inline-flex">
              <Link href="/search">
                View all <ArrowRight />
              </Link>
            </Button>
            <CarouselPrevious className="static translate-y-0" />
            <CarouselNext className="static translate-y-0" />
          </div>
        </div>
        <CarouselContent className="py-1">
          {collection.cars.map((car) => (
            <CarouselItem key={car.id} className="basis-[80%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
              <CarCard
                car={car}
                variant="compact"
                priceUnit={collection.priceUnit}
                action={carAction?.(car)}
                className="h-full"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
