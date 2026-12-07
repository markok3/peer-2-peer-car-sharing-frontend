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
  // Not run through the Next.js image optimizer: Media already serves resized WebP variants (S3Mock on localhost
  // locally, a CDN in production), and demo listings link to plain photo URLs.
  return <Image src={src} alt={alt} fill sizes={sizes} unoptimized className={cn("object-cover", className)} />;
}
