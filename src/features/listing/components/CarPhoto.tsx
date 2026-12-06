import Image from "next/image";
import { ImagePlaceholder } from "@/components/media/ImagePlaceholder";
import { cn } from "@/lib/utils";

type CarPhotoProps = {
  /** Photo URL; undefined renders a neutral placeholder (car without photos). */
  src: string | undefined;
  alt: string;
  sizes: string;
  className?: string;
};

/** A car photo, or a neutral placeholder while the car has no uploaded photos. */
export function CarPhoto({ src, alt, sizes, className }: CarPhotoProps) {
  if (!src) {
    return <ImagePlaceholder label="No photos yet" className={className} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} />;
}
