import { Car } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { cn } from "@/lib/utils";

type CarThumbnailProps = {
  url: string | null;
  alt: string;
  className?: string;
};

/** A trip's car photo (4:3), or a car icon when there is none. */
export function CarThumbnail({ url, alt, className }: CarThumbnailProps) {
  return (
    <div className={cn("shrink-0 overflow-hidden rounded-md bg-muted", className)}>
      <AspectRatio ratio={4 / 3}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- permanent Media URLs
          <img src={url} alt={alt} className="size-full object-cover" loading="lazy" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Car className="size-6" />
          </div>
        )}
      </AspectRatio>
    </div>
  );
}
