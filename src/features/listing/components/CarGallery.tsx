"use client";

import { Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FavouriteButton } from "@/features/favourites";
import { cn } from "@/lib/utils";
import { useCarGallery } from "../hooks/useCarGallery";
import type { CarDetailsPhoto } from "../models/CarDetails";
import { CarPhoto } from "./CarPhoto";
import { CarPhotoCarousel } from "./CarPhotoCarousel";

type CarGalleryProps = {
  /** The car's listing id, for the heart. */
  carId: string;
  photos: CarDetailsPhoto[];
  /** "Toyota RAV4 2022", for the alt texts. */
  name: string;
};

/**
 * Photos at the top of the car page, as on Turo: on large screens the cover photo with the next two beside it and
 * "View all photos"; on phones a swipeable carousel. Any photo opens the viewer at that photo.
 */
export function CarGallery({ carId, photos, name }: CarGalleryProps) {
  const gallery = useCarGallery();
  const side = photos.slice(1, 3);

  return (
    <section aria-label="Photos" className="relative">
      <div className="overflow-hidden rounded-lg bg-muted md:hidden">
        {photos.length > 1 ? (
          <CarPhotoCarousel photos={photos.map((photo) => photo.src)} alt={name} sizes="100vw" />
        ) : (
          <div className="relative aspect-[3/2]">
            <CarPhoto src={photos[0]?.src} alt={name} sizes="100vw" />
          </div>
        )}
      </div>

      <div
        className={cn(
          "hidden h-[28rem] gap-2 overflow-hidden rounded-lg md:grid",
          side.length > 0 ? "grid-cols-3" : "grid-cols-1",
        )}
      >
        <PhotoButton
          photo={photos[0]}
          alt={name}
          sizes="(min-width: 1280px) 860px, 66vw"
          className={cn(side.length > 0 && "col-span-2")}
          onClick={() => gallery.show(0)}
        />
        {side.length > 0 && (
          <div className={cn("grid gap-2", side.length > 1 ? "grid-rows-2" : "grid-rows-1")}>
            {side.map((photo, index) => (
              <PhotoButton
                key={photo.src}
                photo={photo}
                alt={`${name}, photo ${index + 2}`}
                sizes="(min-width: 1280px) 430px, 33vw"
                onClick={() => gallery.show(index + 1)}
              />
            ))}
          </div>
        )}
      </div>

      <FavouriteButton listingId={carId} label={name} className="absolute top-3 right-3 z-10" />
      {photos.length > 1 && (
        <Button
          variant="overlay"
          size="sm"
          className="absolute right-3 bottom-3 z-10 hidden md:inline-flex"
          onClick={() => gallery.show(0)}
        >
          <Images /> View all {photos.length} photos
        </Button>
      )}

      <Dialog open={gallery.open} onOpenChange={gallery.onOpenChange}>
        <DialogContent className="max-w-[calc(100%-2rem)] gap-3 p-3 sm:max-w-5xl">
          <DialogTitle className="sr-only">Photos of the {name}</DialogTitle>
          <DialogDescription className="sr-only">Use the arrows to see every photo.</DialogDescription>
          <Carousel opts={{ loop: true, startIndex: gallery.startIndex }} className="group/photos">
            <CarouselContent className="-ml-0">
              {photos.map((photo, index) => (
                <CarouselItem key={photo.large} className="relative aspect-[3/2] overflow-hidden rounded-md pl-0">
                  <CarPhoto src={photo.large} alt={`${name}, photo ${index + 1} of ${photos.length}`} sizes="1024px" />
                </CarouselItem>
              ))}
            </CarouselContent>
            {photos.length > 1 && (
              <>
                <CarouselPrevious variant="overlay" className="left-3 z-10" />
                <CarouselNext variant="overlay" className="right-3 z-10" />
              </>
            )}
          </Carousel>
        </DialogContent>
      </Dialog>
    </section>
  );
}

type PhotoButtonProps = {
  photo: CarDetailsPhoto | undefined;
  alt: string;
  sizes: string;
  className?: string;
  onClick: () => void;
};

/** One photo of the large-screen grid; opens the viewer. */
function PhotoButton({ photo, alt, sizes, className, onClick }: PhotoButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "group/photo relative overflow-hidden bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
      onClick={onClick}
      disabled={!photo}
      aria-label={photo ? `Open photo: ${alt}` : undefined}
    >
      <CarPhoto
        src={photo?.src}
        alt={alt}
        sizes={sizes}
        className="transition-transform duration-300 ease-standard group-hover/photo:scale-[1.02]"
      />
    </button>
  );
}
