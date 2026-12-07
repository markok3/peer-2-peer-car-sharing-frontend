import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type DamagePhotosProps = {
  photos: { imageId: string; url: string | null; largeUrl?: string | null }[];
  label: string;
  className?: string;
};

/** Small square photos of a damage; each opens the large photo. */
export function DamagePhotos({ photos, label, className }: DamagePhotosProps) {
  if (photos.length === 0) return null;
  return (
    <ul className={cn("grid grid-cols-4 gap-2", className)}>
      {photos.map((photo, index) => (
        <li key={photo.imageId} className="overflow-hidden rounded-md border">
          <a href={photo.largeUrl ?? photo.url ?? undefined} target="_blank" rel="noreferrer">
            <AspectRatio ratio={1} className="bg-muted">
              {photo.url ? (
                // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                <img src={photo.url} alt={`${label} ${index + 1}`} className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Spinner />
                </div>
              )}
            </AspectRatio>
          </a>
        </li>
      ))}
    </ul>
  );
}
