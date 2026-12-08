import { ImageOff } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type ClaimPhotosProps = {
  /** `url` null: still processing; `rejected`: Media couldn't read it. */
  photos: { key: string; url: string | null; largeUrl?: string | null; rejected?: boolean }[];
  label: string;
  className?: string;
};

/** Small square photos; each opens the large photo. */
export function ClaimPhotos({ photos, label, className }: ClaimPhotosProps) {
  if (photos.length === 0) return null;
  return (
    <ul className={cn("grid grid-cols-4 gap-2 sm:grid-cols-5", className)}>
      {photos.map((photo, index) => (
        <li key={photo.key} className="overflow-hidden rounded-md border">
          <a href={photo.largeUrl ?? photo.url ?? undefined} target="_blank" rel="noreferrer">
            <AspectRatio ratio={1} className="bg-muted">
              {photo.url ? (
                // eslint-disable-next-line @next/next/no-img-element -- Media URLs and local previews
                <img src={photo.url} alt={`${label} ${index + 1}`} className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  {photo.rejected ? <ImageOff className="size-4" aria-label="Photo can't be shown" /> : <Spinner />}
                </div>
              )}
            </AspectRatio>
          </a>
        </li>
      ))}
    </ul>
  );
}
