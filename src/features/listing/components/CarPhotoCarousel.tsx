import { CarPhoto } from "./CarPhoto";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type CarPhotoCarouselProps = {
  photos: string[];
  alt: string;
  sizes: string;
};

/** Swipeable car photos with arrows on hover and dots, as on search result cards. */
export function CarPhotoCarousel({ photos, alt, sizes }: CarPhotoCarouselProps) {
  return (
    <Carousel opts={{ loop: true }} className="group/photos h-full">
      <CarouselContent className="-ml-0 h-full">
        {photos.map((src, index) => (
          <CarouselItem key={src} className="relative aspect-[3/2] pl-0">
            <CarPhoto src={src} alt={`${alt}, photo ${index + 1}`} sizes={sizes} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious
        variant="overlay"
        className="left-2 z-10 opacity-0 transition-opacity group-hover/photos:opacity-100 focus-visible:opacity-100 disabled:opacity-0"
      />
      <CarouselNext
        variant="overlay"
        className="right-2 z-10 opacity-0 transition-opacity group-hover/photos:opacity-100 focus-visible:opacity-100 disabled:opacity-0"
      />
      <CarouselDots className="absolute inset-x-0 bottom-2 z-10" />
    </Carousel>
  );
}
